/**
 * reader-maintenance — daily retention sweep so private reading data doesn't
 * grow unbounded. Keeps unread items forever; prunes old read/tombstoned rows.
 */
import { type Database, inboxItems, notifications } from "@lifepress/db";
import { and, isNotNull, lt, sql } from "drizzle-orm";

export async function readerMaintenance(db: Database): Promise<void> {
  // Read reader items older than 90 days
  const prunedRead = await db
    .delete(inboxItems)
    .where(
      and(
        isNotNull(inboxItems.readAt),
        lt(inboxItems.publishedAt, sql`now() - interval '90 days'`),
      ),
    )
    .returning({ id: inboxItems.id });

  // Tombstoned (remotely deleted) items older than 30 days
  const prunedTombstoned = await db
    .delete(inboxItems)
    .where(
      and(
        isNotNull(inboxItems.deletedAt),
        lt(inboxItems.deletedAt, sql`now() - interval '30 days'`),
      ),
    )
    .returning({ id: inboxItems.id });

  // Read notifications older than 90 days
  const prunedNotifs = await db
    .delete(notifications)
    .where(
      and(
        isNotNull(notifications.readAt),
        lt(notifications.createdAt, sql`now() - interval '90 days'`),
      ),
    )
    .returning({ id: notifications.id });

  console.log(
    `[maintenance] pruned ${prunedRead.length} read + ${prunedTombstoned.length} tombstoned inbox items, ${prunedNotifs.length} old notifications`,
  );
}
