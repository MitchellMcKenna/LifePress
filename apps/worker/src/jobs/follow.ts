/**
 * send-follow / send-unfollow — outbound Follow lifecycle for the Reader.
 * Mirrors federate-item: jobs enqueue signed delivery via Fedify's queue.
 */
import type { Federation } from "@fedify/fedify";
import { Follow, Undo } from "@fedify/fedify/vocab";
import type { Config } from "@lifepress/core";
import { type Database, following, users } from "@lifepress/db";
import type { FedContextData } from "@lifepress/federation";
import { eq } from "drizzle-orm";

export interface FollowJobData {
  followingId: string;
}

async function loadRowWithUser(db: Database, followingId: string) {
  const [row] = await db
    .select({ follow: following, username: users.username })
    .from(following)
    .innerJoin(users, eq(following.userId, users.id))
    .where(eq(following.id, followingId))
    .limit(1);
  return row;
}

export async function sendFollow(
  db: Database,
  fed: Federation<FedContextData>,
  config: Config,
  data: FollowJobData,
) {
  const row = await loadRowWithUser(db, data.followingId);
  if (!row || row.follow.state !== "pending") return; // idempotent

  const ctx = fed.createContext(new URL(config.PUBLIC_URL), null);
  const follow = new Follow({
    // Deterministic fragment on OUR actor: dereferenceable, and Accept
    // matching can recover the row id from the URI.
    id: new URL(`#follows/${row.follow.id}`, ctx.getActorUri(row.username)),
    actor: ctx.getActorUri(row.username),
    object: new URL(row.follow.actorUri),
  });
  await ctx.sendActivity(
    { identifier: row.username },
    { id: new URL(row.follow.actorUri), inboxId: new URL(row.follow.inboxUrl) },
    follow,
  );
  await db
    .update(following)
    .set({
      followActivityId: follow.id?.href ?? null,
      lastAttemptAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(following.id, row.follow.id));
  console.log(`[reader] Follow sent to ${row.follow.handle ?? row.follow.actorUri}`);
}

export async function sendUnfollow(
  db: Database,
  fed: Federation<FedContextData>,
  config: Config,
  data: FollowJobData,
) {
  const row = await loadRowWithUser(db, data.followingId);
  if (!row || row.follow.state !== "unfollowing") return;

  const ctx = fed.createContext(new URL(config.PUBLIC_URL), null);
  const follow = new Follow({
    id: row.follow.followActivityId
      ? new URL(row.follow.followActivityId)
      : new URL(`#follows/${row.follow.id}`, ctx.getActorUri(row.username)),
    actor: ctx.getActorUri(row.username),
    object: new URL(row.follow.actorUri),
  });
  await ctx.sendActivity(
    { identifier: row.username },
    { id: new URL(row.follow.actorUri), inboxId: new URL(row.follow.inboxUrl) },
    new Undo({
      id: new URL(`#unfollows/${crypto.randomUUID()}`, ctx.getActorUri(row.username)),
      actor: ctx.getActorUri(row.username),
      object: follow,
    }),
  );
  // Row goes away; inbox items survive via onDelete: set null
  await db.delete(following).where(eq(following.id, row.follow.id));
  console.log(`[reader] Unfollowed ${row.follow.handle ?? row.follow.actorUri}`);
}
