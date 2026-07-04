/**
 * federate-item / federate-delete — deliver Create/Delete activities for an
 * item to the user's followers via Fedify's queued delivery.
 */
import type { Federation } from "@fedify/fedify";
import { Create, Delete, Note, PUBLIC_COLLECTION, Tombstone } from "@fedify/fedify/vocab";
import { Temporal } from "@js-temporal/polyfill";
import type { Config } from "@lifepress/core";
import { type Database, items, users } from "@lifepress/db";
import { type FedContextData, itemToNote } from "@lifepress/federation";
import { eq } from "drizzle-orm";

export interface FederateJobData {
  itemId: number;
}

async function loadItemWithUser(db: Database, itemId: number) {
  const [row] = await db
    .select({ item: items, username: users.username, settings: users.settings })
    .from(items)
    .innerJoin(users, eq(items.userId, users.id))
    .where(eq(items.id, itemId))
    .limit(1);
  return row;
}

function federationEnabled(settings: unknown): boolean {
  return (settings as { federation_enabled?: boolean } | null)?.federation_enabled !== false;
}

export async function federateItem(
  db: Database,
  fed: Federation<FedContextData>,
  config: Config,
  data: FederateJobData,
) {
  const row = await loadItemWithUser(db, data.itemId);
  if (!row) return;
  const { item, username } = row;
  // Idempotent + respects visibility and the per-user kill switch
  if (item.visibility !== "public" || item.deletedAt || item.federatedAt) return;
  if (!federationEnabled(row.settings)) return;

  const ctx = fed.createContext(new URL(config.PUBLIC_URL), null);
  const note = itemToNote(ctx, username, item);
  const create = new Create({
    id: new URL("#create", note.id ?? undefined),
    actor: ctx.getActorUri(username),
    object: note,
    to: PUBLIC_COLLECTION,
    cc: ctx.getFollowersUri(username),
    published: Temporal.Instant.fromEpochMilliseconds(item.publishedAt.getTime()),
  });
  await ctx.sendActivity({ identifier: username }, "followers", create);

  await db
    .update(items)
    .set({ federatedAt: new Date(), apActivityUri: create.id?.href ?? null, updatedAt: new Date() })
    .where(eq(items.id, item.id));
  console.log(`[federate] delivered Create for item ${item.publicId} (@${username})`);
}

export async function federateDelete(
  db: Database,
  fed: Federation<FedContextData>,
  config: Config,
  data: FederateJobData,
) {
  const row = await loadItemWithUser(db, data.itemId);
  if (!row) return;
  const { item, username } = row;
  // Only retract things that were actually announced
  if (!item.federatedAt) return;

  const ctx = fed.createContext(new URL(config.PUBLIC_URL), null);
  const noteUri = ctx.getObjectUri(Note, { identifier: username, id: item.publicId });
  await ctx.sendActivity(
    { identifier: username },
    "followers",
    new Delete({
      id: new URL("#delete", noteUri),
      actor: ctx.getActorUri(username),
      object: new Tombstone({ id: noteUri }),
      to: PUBLIC_COLLECTION,
      cc: ctx.getFollowersUri(username),
    }),
  );

  await db
    .update(items)
    .set({ federatedAt: null, updatedAt: new Date() })
    .where(eq(items.id, item.id));
  console.log(`[federate] delivered Delete for item ${item.publicId} (@${username})`);
}
