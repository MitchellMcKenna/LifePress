/**
 * Reader inbound handlers: activities from actors the user follows.
 *
 * Routing fact: followed actors deliver to the SHARED inbox, so there is no
 * recipient identifier — every handler fans out by asking "which local users
 * follow this sender?" (following.actorUri, indexed).
 */
import type { Federation, InboxContext } from "@fedify/fedify";
import {
  type Accept,
  type Announce,
  type Object as ASObject,
  type Create,
  type Delete,
  Tombstone,
  type Update,
} from "@fedify/fedify/vocab";
import { sanitizeRemoteHtml } from "@lifepress/core";
import type { Config } from "@lifepress/core/config";
import { type Database, following, inboxItems, users } from "@lifepress/db";
import { and, eq, inArray } from "drizzle-orm";
import type { FedContextData } from "./federation.ts";

/** Object types the reader stores (Ghost=Article, PeerTube=Video, Pixelfed=Note+attachments). */
const READABLE_TYPES = new Set(["Note", "Article", "Page", "Question", "Video", "Image", "Event"]);

type FollowingRow = typeof following.$inferSelect;

async function acceptedFollowersOf(db: Database, actorUri: string): Promise<FollowingRow[]> {
  return db
    .select()
    .from(following)
    .where(and(eq(following.actorUri, actorUri), eq(following.state, "accepted")));
}

// ---------------------------------------------------------------------------
// Accept / Reject — answers to OUR outbound Follows
// ---------------------------------------------------------------------------

/**
 * Match an Accept/Reject to its `following` row WITHOUT dereferencing the
 * embedded Follow: our Follow ids are `#follows/<rowId>` fragments, so
 * accept.objectId carries the row id directly. (Dereferencing fails anyway:
 * Fedify's anti-spoofing refetches cross-origin embedded objects, and our
 * fragment id resolves to the actor document, not a Follow.)
 * The sender must be the actor the row follows — that's the auth check.
 */
async function matchFollowRow(db: Database, activity: Accept): Promise<FollowingRow | null> {
  const senderUri = activity.actorId?.href;
  if (!senderUri) return null;
  const rowId = activity.objectId?.href.match(/#follows\/([0-9a-f-]{36})/)?.[1];
  if (rowId) {
    const [row] = await db.select().from(following).where(eq(following.id, rowId)).limit(1);
    // sender must be the followed actor, else ignore (spoof attempt or stale)
    return row && row.actorUri === senderUri ? row : null;
  }
  // Fallback for servers that don't echo our Follow id: the sender's pending
  // follow (at most one per user by unique index).
  const [row] = await db
    .select()
    .from(following)
    .where(and(eq(following.actorUri, senderUri), eq(following.state, "pending")))
    .limit(1);
  return row ?? null;
}

export async function handleAccept(
  db: Database,
  _ctx: InboxContext<FedContextData>,
  accept: Accept,
): Promise<void> {
  const row = await matchFollowRow(db, accept);
  if (!row) return;
  await db
    .update(following)
    .set({ state: "accepted", acceptedAt: new Date(), updatedAt: new Date() })
    .where(eq(following.id, row.id));
  console.log(`[reader] follow accepted by ${row.handle ?? row.actorUri}`);
}

export async function handleReject(
  db: Database,
  _ctx: InboxContext<FedContextData>,
  reject: Accept, // Reject has the same shape we need (actorId + objectId)
): Promise<void> {
  const row = await matchFollowRow(db, reject);
  if (!row) return;
  await db
    .update(following)
    .set({ state: "rejected", updatedAt: new Date() })
    .where(eq(following.id, row.id));
  console.log(`[reader] follow REJECTED by ${row.handle ?? row.actorUri}`);
}

// ---------------------------------------------------------------------------
// Content extraction
// ---------------------------------------------------------------------------

interface ExtractedObject {
  apObjectId: string;
  objectType: string;
  as2: Record<string, unknown>;
  title: string | null;
  summaryHtml: string | null;
  bodyHtml: string | null;
  url: string | null;
  imageUrl: string | null;
  publishedAt: Date;
}

async function extractObject(
  object: ASObject,
  opts: { documentLoader?: unknown } = {},
): Promise<ExtractedObject | null> {
  const typeName = object.constructor.name;
  if (object.id == null || !READABLE_TYPES.has(typeName)) return null;

  let imageUrl: string | null = null;
  try {
    for await (const attachment of object.getAttachments(
      opts as Parameters<ASObject["getAttachments"]>[0],
    )) {
      const att = attachment as { mediaType?: string | null; url?: unknown };
      const mediaType = att.mediaType ?? "";
      const url = att.url;
      const href = url instanceof URL ? url.href : ((url as { href?: URL })?.href?.href ?? null);
      if (
        href &&
        (String(mediaType).startsWith("image/") || attachment?.constructor.name === "Image")
      ) {
        imageUrl = href;
        break;
      }
    }
  } catch {
    // attachments are best-effort
  }

  const published = object.published ? new Date(object.published.epochMilliseconds) : new Date();

  return {
    apObjectId: object.id.href,
    objectType: typeName,
    as2: (await object.toJsonLd({ format: "compact" })) as Record<string, unknown>,
    title: object.name?.toString() ?? null,
    summaryHtml: sanitizeRemoteHtml(object.summary?.toString() ?? null),
    bodyHtml: sanitizeRemoteHtml(object.content?.toString() ?? null),
    url: object.url instanceof URL ? object.url.href : object.id.href,
    imageUrl,
    publishedAt: published,
  };
}

// ---------------------------------------------------------------------------
// Create / Update / Delete / Announce
// ---------------------------------------------------------------------------

export async function handleCreate(
  db: Database,
  ctx: InboxContext<FedContextData>,
  create: Create,
): Promise<void> {
  if (create.actorId == null) return;
  const followers = await acceptedFollowersOf(db, create.actorId.href);
  if (followers.length === 0) {
    console.log(`[reader] Create from unfollowed actor dropped: ${create.actorId.href}`);
    return;
  }

  const object = await create.getObject(ctx);
  if (!object || object.id == null) {
    console.log(`[reader] Create object unresolvable: ${create.objectId?.href}`);
    return;
  }
  // v1 reader is flat: skip replies
  if (object.replyTargetId != null) return;

  const extracted = await extractObject(object);
  if (!extracted) {
    console.log(`[reader] Create object type not readable: ${object.constructor.name}`);
    return;
  }

  for (const f of followers) {
    await db
      .insert(inboxItems)
      .values({
        userId: f.userId,
        source: "ap",
        followingId: f.id,
        apObjectId: extracted.apObjectId,
        externalId: extracted.apObjectId,
        objectType: extracted.objectType,
        as2: extracted.as2,
        authorName: f.name,
        authorHandle: f.handle,
        authorUrl: f.url,
        authorAvatarUrl: f.avatarUrl,
        title: extracted.title,
        summaryHtml: extracted.summaryHtml,
        bodyHtml: extracted.bodyHtml,
        url: extracted.url,
        imageUrl: extracted.imageUrl,
        publishedAt: extracted.publishedAt,
      })
      .onConflictDoNothing();
  }
}

export async function handleUpdate(
  db: Database,
  ctx: InboxContext<FedContextData>,
  update: Update,
): Promise<void> {
  if (update.actorId == null) return;
  const followers = await acceptedFollowersOf(db, update.actorId.href);
  if (followers.length === 0) return;

  const object = await update.getObject(ctx);
  if (!object || object.id == null) return;

  // Actor profile edit → refresh the cached following profile
  if (object.id.href === update.actorId.href) {
    const actor = object as ASObject & { preferredUsername?: unknown };
    await db
      .update(following)
      .set({
        name: object.name?.toString() ?? null,
        summaryHtml: sanitizeRemoteHtml(object.summary?.toString() ?? null),
        updatedAt: new Date(),
      })
      .where(eq(following.actorUri, update.actorId.href));
    void actor;
    return;
  }

  const extracted = await extractObject(object);
  if (!extracted) return;
  await db
    .update(inboxItems)
    .set({
      as2: extracted.as2,
      title: extracted.title,
      summaryHtml: extracted.summaryHtml,
      bodyHtml: extracted.bodyHtml,
      url: extracted.url,
      imageUrl: extracted.imageUrl,
    })
    .where(
      and(
        eq(inboxItems.apObjectId, extracted.apObjectId),
        inArray(
          inboxItems.userId,
          followers.map((f) => f.userId),
        ),
      ),
    );
}

export async function handleDelete(
  db: Database,
  ctx: InboxContext<FedContextData>,
  del: Delete,
): Promise<void> {
  if (del.actorId == null || del.objectId == null) return;
  const followers = await acceptedFollowersOf(db, del.actorId.href);
  if (followers.length === 0) return;
  await db
    .update(inboxItems)
    .set({ deletedAt: new Date() })
    .where(
      and(
        eq(inboxItems.apObjectId, del.objectId.href),
        inArray(
          inboxItems.userId,
          followers.map((f) => f.userId),
        ),
      ),
    );
  void ctx;
}

export async function handleAnnounce(
  db: Database,
  fed: Federation<FedContextData>,
  config: Config,
  ctx: InboxContext<FedContextData>,
  announce: Announce,
): Promise<void> {
  if (announce.actorId == null || announce.id == null) return;
  const followers = await acceptedFollowersOf(db, announce.actorId.href);
  if (followers.length === 0) return;

  // Boosted object often lives on a third server; authorized-fetch instances
  // require a SIGNED fetch — use the first follower's identity.
  const [firstFollower] = followers;
  if (!firstFollower) return;
  const [user] = await db
    .select({ username: users.username })
    .from(users)
    .where(eq(users.id, firstFollower.userId))
    .limit(1);
  if (!user) return;
  const octx = fed.createContext(new URL(config.PUBLIC_URL), null);
  const documentLoader = await octx.getDocumentLoader({ identifier: user.username });

  let object: ASObject | null = null;
  try {
    object = (await announce.getObject({
      documentLoader,
      contextLoader: ctx.contextLoader,
    })) as ASObject | null;
  } catch (err) {
    console.warn(`[reader] Announce deref failed for ${announce.id.href}:`, err);
    return;
  }
  if (!object || object.id == null || object.replyTargetId != null) return;

  const extracted = await extractObject(object, { documentLoader });
  if (!extracted) return;

  // Original author (≠ the followed booster)
  let authorName: string | null = null;
  let authorHandle: string | null = null;
  let authorUrl: string | null = null;
  let authorAvatarUrl: string | null = null;
  try {
    const author = await object.getAttribution({ documentLoader });
    if (author?.id) {
      authorName = author.name?.toString() ?? null;
      authorHandle = author.preferredUsername
        ? `@${author.preferredUsername.toString()}@${author.id.host}`
        : null;
      authorUrl = author.url instanceof URL ? author.url.href : author.id.href;
      const icon = await author.getIcon({ documentLoader });
      const iconUrl = icon?.url;
      authorAvatarUrl = iconUrl instanceof URL ? iconUrl.href : null;
    }
  } catch {
    // author enrichment is best-effort
  }

  for (const f of followers) {
    await db
      .insert(inboxItems)
      .values({
        userId: f.userId,
        source: "ap",
        followingId: f.id,
        apObjectId: extracted.apObjectId,
        externalId: announce.id.href, // Announce id: boosts are distinct rows
        objectType: extracted.objectType,
        as2: extracted.as2,
        authorName,
        authorHandle,
        authorUrl,
        authorAvatarUrl,
        boostedBy: { name: f.name, handle: f.handle, url: f.url },
        title: extracted.title,
        summaryHtml: extracted.summaryHtml,
        bodyHtml: extracted.bodyHtml,
        url: extracted.url,
        imageUrl: extracted.imageUrl,
        publishedAt: extracted.publishedAt,
      })
      .onConflictDoNothing();
  }
}

export async function handleDeleteTombstoneGuard(object: unknown): Promise<boolean> {
  return object instanceof Tombstone;
}
