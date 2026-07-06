/**
 * Notification handlers: inbound interactions targeting the local user's OWN
 * content (Like, Announce/boost, reply) and new followers. Distinct from the
 * reader handlers, which store posts FROM actors you follow.
 */
import type { InboxContext } from "@fedify/fedify";
import {
  type Accept,
  type Activity,
  Announce,
  type Object as ASObject,
  type Create,
  Like,
} from "@fedify/fedify/vocab";
import type { JobQueue } from "@lifepress/core";
import { sanitizeRemoteHtml } from "@lifepress/core";
import type { Config } from "@lifepress/core/config";
import { type Database, items, notifications, users } from "@lifepress/db";
import { and, eq } from "drizzle-orm";
import type { FedContextData } from "./federation.ts";

let notificationQueue: JobQueue | null = null;
/** Wired by createLifepressFederation; push jobs are skipped when absent. */
export function setNotificationQueue(queue: JobQueue | null): void {
  notificationQueue = queue;
}

interface OwnedItem {
  id: number;
  userId: string;
  uri: string;
  snippet: string | null;
}

function stripHtml(html: string | null): string | null {
  if (!html) return null;
  const text = html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text ? text.slice(0, 100) : null;
}

/** If `uri` is one of our items (/users/{username}/items/{publicId}), load it. */
async function findOwnedItem(
  db: Database,
  config: Config,
  uri: string | undefined,
): Promise<OwnedItem | null> {
  if (!uri || !uri.startsWith(config.PUBLIC_URL)) return null;
  const m = uri.match(/\/users\/([^/]+)\/items\/([^/?#]+)/);
  const username = m?.[1];
  const publicId = m?.[2];
  if (!username || !publicId) return null;
  const [row] = await db
    .select({
      id: items.id,
      userId: items.userId,
      publicId: items.publicId,
      title: items.title,
      bodyHtml: items.bodyHtml,
    })
    .from(items)
    .innerJoin(users, eq(items.userId, users.id))
    .where(and(eq(users.username, username), eq(items.publicId, publicId)))
    .limit(1);
  if (!row) return null;
  return { id: row.id, userId: row.userId, uri, snippet: row.title ?? stripHtml(row.bodyHtml) };
}

interface ActorInfo {
  uri: string;
  name: string | null;
  handle: string | null;
  url: string | null;
  avatarUrl: string | null;
}

async function actorInfo(
  ctx: InboxContext<FedContextData>,
  activity: Activity,
): Promise<ActorInfo | null> {
  let actor: Awaited<ReturnType<Activity["getActor"]>> = null;
  try {
    actor = await activity.getActor(ctx);
  } catch {
    // fall back to the bare actor id below
  }
  const uri = actor?.id?.href ?? activity.actorId?.href;
  if (!uri) return null;
  let avatarUrl: string | null = null;
  try {
    const icon = await actor?.getIcon(ctx);
    avatarUrl = icon?.url instanceof URL ? icon.url.href : null;
  } catch {
    // avatar is cosmetic
  }
  return {
    uri,
    name: actor?.name?.toString() ?? null,
    handle:
      actor?.preferredUsername && actor.id
        ? `@${actor.preferredUsername.toString()}@${actor.id.host}`
        : null,
    url: actor?.url instanceof URL ? actor.url.href : uri,
    avatarUrl,
  };
}

async function insertNotification(
  db: Database,
  data: {
    userId: string;
    type: string;
    externalId: string;
    actor: ActorInfo;
    target?: OwnedItem | null;
    reply?: { url: string | null; bodyHtml: string | null };
    as2?: unknown;
  },
): Promise<void> {
  await db
    .insert(notifications)
    .values({
      userId: data.userId,
      type: data.type,
      externalId: data.externalId,
      actorUri: data.actor.uri,
      actorName: data.actor.name,
      actorHandle: data.actor.handle,
      actorUrl: data.actor.url,
      actorAvatarUrl: data.actor.avatarUrl,
      targetItemId: data.target?.id ?? null,
      targetUri: data.target?.uri ?? null,
      targetSnippet: data.target?.snippet ?? null,
      replyUrl: data.reply?.url ?? null,
      replyBodyHtml: data.reply?.bodyHtml ?? null,
      as2: data.as2 ?? null,
    })
    .onConflictDoNothing()
    .returning({ id: notifications.id })
    .then(async (rows) => {
      // New notification → push (debounced per user; no-op without relay config)
      const created = rows[0];
      if (created && notificationQueue) {
        await notificationQueue
          .send("send-push", { userId: data.userId }, { singletonKey: `push-${data.userId}` })
          .catch(() => {});
      }
    });
}

export async function handleLikeNotification(
  db: Database,
  config: Config,
  ctx: InboxContext<FedContextData>,
  like: Like,
): Promise<void> {
  const target = await findOwnedItem(db, config, like.objectId?.href);
  if (!target) return;
  const actor = await actorInfo(ctx, like);
  if (!actor) return;
  await insertNotification(db, {
    userId: target.userId,
    type: "like",
    externalId: `${actor.uri}|like|${target.uri}`,
    actor,
    target,
  });
  console.log(`[notif] like on ${target.uri} by ${actor.handle ?? actor.uri}`);
}

/** Returns true if the Announce was a boost of OUR item (so the reader path can skip it). */
export async function handleBoostNotification(
  db: Database,
  config: Config,
  ctx: InboxContext<FedContextData>,
  announce: Announce,
): Promise<boolean> {
  const target = await findOwnedItem(db, config, announce.objectId?.href);
  if (!target) return false;
  const actor = await actorInfo(ctx, announce);
  if (!actor) return true;
  await insertNotification(db, {
    userId: target.userId,
    type: "boost",
    externalId: `${actor.uri}|boost|${target.uri}`,
    actor,
    target,
  });
  console.log(`[notif] boost on ${target.uri} by ${actor.handle ?? actor.uri}`);
  return true;
}

/** Returns true if the Create was a reply to OUR item (still also stored in reader if followed). */
export async function handleReplyNotification(
  db: Database,
  config: Config,
  ctx: InboxContext<FedContextData>,
  create: Create,
): Promise<boolean> {
  const object = await create.getObject(ctx);
  if (!object || object.id == null || object.replyTargetId == null) return false;
  const target = await findOwnedItem(db, config, object.replyTargetId.href);
  if (!target) return false;
  const actor = await actorInfo(ctx, create);
  if (!actor) return true;
  await insertNotification(db, {
    userId: target.userId,
    type: "reply",
    externalId: object.id.href, // each reply is distinct
    actor,
    target,
    reply: {
      url: object.url instanceof URL ? object.url.href : object.id.href,
      bodyHtml: sanitizeRemoteHtml(object.content?.toString() ?? null),
    },
  });
  console.log(`[notif] reply to ${target.uri} by ${actor.handle ?? actor.uri}`);
  return true;
}

/**
 * Undo of a Like/Announce that targeted our content → remove the notification.
 * `inner` is the already-dereferenced object of the Undo. Returns true if handled.
 */
export async function handleUndoInteraction(
  db: Database,
  config: Config,
  undoActorUri: string | undefined,
  inner: ASObject | null,
): Promise<boolean> {
  if (!undoActorUri) return false;
  const isLike = inner instanceof Like;
  const isBoost = inner instanceof Announce;
  if (!isLike && !isBoost) return false;
  const target = await findOwnedItem(db, config, inner.objectId?.href);
  if (!target) return false;
  const type = isLike ? "like" : "boost";
  await db
    .delete(notifications)
    .where(
      and(
        eq(notifications.userId, target.userId),
        eq(notifications.externalId, `${undoActorUri}|${type}|${target.uri}`),
      ),
    );
  console.log(`[notif] undo ${type} on ${target.uri} by ${undoActorUri}`);
  return true;
}

/** Called from the Follow handler after a follower is recorded. */
export async function handleFollowNotification(
  db: Database,
  ctx: InboxContext<FedContextData>,
  follow: Accept | Activity,
  userId: string,
): Promise<void> {
  const actor = await actorInfo(ctx, follow as Activity);
  if (!actor) return;
  await insertNotification(db, {
    userId,
    type: "follow",
    externalId: `${actor.uri}|follow`,
    actor,
  });
}
