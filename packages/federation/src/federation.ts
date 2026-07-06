import { createFederation, type Federation } from "@fedify/fedify";
import {
  Accept,
  Announce,
  Create,
  Delete,
  Endpoints,
  Follow,
  Like,
  Note,
  Person,
  Reject,
  Undo,
  Update,
} from "@fedify/fedify/vocab";
import { PostgresKvStore, PostgresMessageQueue } from "@fedify/postgres";
import { Temporal } from "@js-temporal/polyfill";
import type { JobQueue } from "@lifepress/core";
import type { Config } from "@lifepress/core/config";
import { apActivityLog, type Database, followers, following, items, users } from "@lifepress/db";
import { and, count, desc, eq, isNull } from "drizzle-orm";
import type { Sql } from "postgres";
import { getOrCreateKeyPairs } from "./keys.ts";
import {
  handleBoostNotification,
  handleFollowNotification,
  handleLikeNotification,
  handleReplyNotification,
  handleUndoInteraction,
  setNotificationQueue,
} from "./notifications-inbox.ts";
import { itemToNote } from "./objects.ts";
import {
  handleAccept,
  handleAnnounce,
  handleCreate,
  handleDelete,
  handleReject,
  handleUpdate,
} from "./reader-inbox.ts";

/** No per-request context data yet; db/config are closed over. */
export type FedContextData = null;

export interface FederationDeps {
  db: Database;
  /** postgres.js client — @fedify/postgres requires it (separate from pg Pool) */
  sql: Sql;
  config: Config;
  /** Optional app job queue: notification inserts enqueue push delivery */
  jobQueue?: JobQueue;
}

async function findUserByUsername(db: Database, username: string) {
  const rows = await db.select().from(users).where(eq(users.username, username)).limit(1);
  return rows[0];
}

export function createLifepressFederation({
  db,
  sql,
  config,
  jobQueue,
}: FederationDeps): Federation<FedContextData> {
  setNotificationQueue(jobQueue ?? null);
  const federation = createFederation<FedContextData>({
    kv: new PostgresKvStore(sql),
    queue: new PostgresMessageQueue(sql),
    // Pin AP identity to the apex domain — subdomain profile requests must
    // never mint alternate actor URIs.
    origin: config.PUBLIC_URL,
    // http:// PUBLIC_URL = local dev; loopback fetches must be allowed there.
    // Production instances are https and keep full SSRF protection.
    allowPrivateAddress: config.PUBLIC_URL.startsWith("http://"),
  });

  // --- Actor ---------------------------------------------------------------

  federation
    .setActorDispatcher("/users/{identifier}", async (ctx, identifier) => {
      const user = await findUserByUsername(db, identifier);
      if (!user) return null;
      const keys = await ctx.getActorKeyPairs(identifier);
      return new Person({
        id: ctx.getActorUri(identifier),
        preferredUsername: user.username,
        name: user.name ?? user.username,
        summary: user.bio,
        url: new URL(`/@${user.username}`, config.PUBLIC_URL),
        inbox: ctx.getInboxUri(identifier),
        endpoints: new Endpoints({ sharedInbox: ctx.getInboxUri() }),
        outbox: ctx.getOutboxUri(identifier),
        followers: ctx.getFollowersUri(identifier),
        following: ctx.getFollowingUri(identifier),
        publicKey: keys[0]?.cryptographicKey ?? null,
        assertionMethods: keys.map((k) => k.multikey),
        published: Temporal.Instant.fromEpochMilliseconds(user.createdAt.getTime()),
      });
    })
    .setKeyPairsDispatcher(async (_ctx, identifier) => {
      const user = await findUserByUsername(db, identifier);
      if (!user) return [];
      return await getOrCreateKeyPairs(db, config.LIFEPRESS_SECRET, user.id);
    });

  // --- Inbox ---------------------------------------------------------------

  federation
    .setInboxListeners("/users/{identifier}/inbox", "/inbox")
    .on(Follow, async (ctx, follow) => {
      if (follow.objectId == null || follow.id == null) return;
      const parsed = ctx.parseUri(follow.objectId);
      if (parsed?.type !== "actor") return;
      const user = await findUserByUsername(db, parsed.identifier);
      if (!user) return;

      const followerActor = await follow.getActor(ctx);
      if (followerActor?.id == null || followerActor.inboxId == null) return;

      await db
        .insert(followers)
        .values({
          userId: user.id,
          actorUri: followerActor.id.href,
          inboxUrl: followerActor.inboxId.href,
          handle: followerActor.preferredUsername
            ? `@${followerActor.preferredUsername.toString()}@${followerActor.id.host}`
            : null,
          name: followerActor.name?.toString() ?? null,
          acceptedAt: new Date(),
        })
        .onConflictDoNothing();

      await handleFollowNotification(db, ctx, follow, user.id);

      await ctx.sendActivity(
        { identifier: parsed.identifier },
        followerActor,
        new Accept({
          id: new URL(`#accepts/${crypto.randomUUID()}`, ctx.getActorUri(parsed.identifier)),
          actor: ctx.getActorUri(parsed.identifier),
          object: follow,
        }),
      );

      await db
        .insert(apActivityLog)
        .values({
          userId: user.id,
          activityUri: follow.id.href,
          type: "Follow",
          direction: "inbound",
        })
        .onConflictDoNothing();
    })
    .on(Undo, async (ctx, undo) => {
      const object = await undo.getObject(ctx);
      // Undo(Like/Announce) on our content → remove the notification
      if (!(object instanceof Follow)) {
        await handleUndoInteraction(db, config, undo.actorId?.href, object);
        return;
      }
      if (undo.actorId == null || object.objectId == null) return;
      const parsed = ctx.parseUri(object.objectId);
      if (parsed?.type !== "actor") return;
      const user = await findUserByUsername(db, parsed.identifier);
      if (!user) return;
      await db
        .delete(followers)
        .where(and(eq(followers.userId, user.id), eq(followers.actorUri, undo.actorId.href)));
    })
    // --- Reader: answers to OUR follows + content from followed actors ---
    .on(Accept, (ctx, accept) => handleAccept(db, ctx, accept))
    .on(Reject, (ctx, reject) => handleReject(db, ctx, reject as unknown as Accept))
    .on(Create, async (ctx, create) => {
      // A reply to our content → notification; a post from a followed actor → reader
      await handleReplyNotification(db, config, ctx, create);
      await handleCreate(db, ctx, create);
    })
    .on(Update, (ctx, update) => handleUpdate(db, ctx, update))
    .on(Delete, (ctx, del) => handleDelete(db, ctx, del))
    .on(Like, (ctx, like) => handleLikeNotification(db, config, ctx, like))
    .on(Announce, async (ctx, announce) => {
      // A boost of our content → notification; a boost from a followed actor → reader
      await handleBoostNotification(db, config, ctx, announce);
      await handleAnnounce(db, federation, config, ctx, announce);
    });

  // --- Following collection (reader) -----------------------------------------

  federation
    .setFollowingDispatcher("/users/{identifier}/following", async (_ctx, identifier) => {
      const user = await findUserByUsername(db, identifier);
      if (!user) return null;
      const rows = await db
        .select({ actorUri: following.actorUri })
        .from(following)
        .where(and(eq(following.userId, user.id), eq(following.state, "accepted")));
      return { items: rows.map((r) => new URL(r.actorUri)) };
    })
    .setCounter(async (_ctx, identifier) => {
      const user = await findUserByUsername(db, identifier);
      if (!user) return null;
      const [row] = await db
        .select({ value: count() })
        .from(following)
        .where(and(eq(following.userId, user.id), eq(following.state, "accepted")));
      return row?.value ?? 0;
    });

  // --- Objects: items served as AS2 Notes ------------------------------------

  federation.setObjectDispatcher(
    Note,
    "/users/{identifier}/items/{id}",
    async (ctx, { identifier, id }) => {
      const user = await findUserByUsername(db, identifier);
      if (!user) return null;
      const [item] = await db
        .select()
        .from(items)
        .where(and(eq(items.userId, user.id), eq(items.publicId, id)))
        .limit(1);
      if (item?.visibility !== "public" || item.deletedAt) return null;
      return itemToNote(ctx, identifier, item);
    },
  );

  // --- Outbox: paged Create activities over public items ----------------------

  const OUTBOX_PAGE = 20;
  federation
    .setOutboxDispatcher("/users/{identifier}/outbox", async (ctx, identifier, cursor) => {
      const user = await findUserByUsername(db, identifier);
      if (!user) return null;
      const offset = cursor ? Number.parseInt(cursor, 10) || 0 : 0;
      const rows = await db
        .select()
        .from(items)
        .where(
          and(eq(items.userId, user.id), eq(items.visibility, "public"), isNull(items.deletedAt)),
        )
        .orderBy(desc(items.publishedAt), desc(items.id))
        .limit(OUTBOX_PAGE + 1)
        .offset(offset);
      const page = rows.slice(0, OUTBOX_PAGE);
      return {
        items: page.map(
          (item) =>
            new Create({
              id: new URL(`#create`, ctx.getObjectUri(Note, { identifier, id: item.publicId })),
              actor: ctx.getActorUri(identifier),
              object: itemToNote(ctx, identifier, item),
              published: Temporal.Instant.fromEpochMilliseconds(item.publishedAt.getTime()),
            }),
        ),
        nextCursor: rows.length > OUTBOX_PAGE ? String(offset + OUTBOX_PAGE) : null,
      };
    })
    .setFirstCursor(async () => "0")
    .setCounter(async (_ctx, identifier) => {
      const user = await findUserByUsername(db, identifier);
      if (!user) return null;
      const [row] = await db
        .select({ value: count() })
        .from(items)
        .where(
          and(eq(items.userId, user.id), eq(items.visibility, "public"), isNull(items.deletedAt)),
        );
      return row?.value ?? 0;
    });

  // --- Followers collection --------------------------------------------------

  federation
    .setFollowersDispatcher("/users/{identifier}/followers", async (_ctx, identifier, _cursor) => {
      const user = await findUserByUsername(db, identifier);
      if (!user) return null;
      const rows = await db.select().from(followers).where(eq(followers.userId, user.id));
      return {
        items: rows.map((row) => ({
          id: new URL(row.actorUri),
          inboxId: new URL(row.inboxUrl),
        })),
      };
    })
    .setCounter(async (_ctx, identifier) => {
      const user = await findUserByUsername(db, identifier);
      if (!user) return null;
      const [row] = await db
        .select({ value: count() })
        .from(followers)
        .where(eq(followers.userId, user.id));
      return row?.value ?? 0;
    });

  // --- NodeInfo --------------------------------------------------------------

  federation.setNodeInfoDispatcher("/nodeinfo/2.1", async () => {
    const [row] = await db.select({ value: count() }).from(users);
    return {
      software: {
        name: "lifepress",
        version: "2.0.0",
      },
      protocols: ["activitypub"],
      usage: {
        users: { total: row?.value ?? 0 },
        localPosts: 0,
        localComments: 0,
      },
    };
  });

  return federation;
}
