/**
 * scheduler-tick — every minute, enqueue poll-connection for each due
 * connection. Singleton keys collapse duplicate enqueues.
 */
import type { JobQueue } from "@lifepress/core";
import { connections, type Database } from "@lifepress/db";
import { and, eq, lte } from "drizzle-orm";

export async function schedulerTick(db: Database, queue: JobQueue) {
  const due = await db
    .select({ id: connections.id })
    .from(connections)
    .where(and(eq(connections.status, "active"), lte(connections.nextPollAt, new Date())))
    .limit(200);

  for (const row of due) {
    await queue.send("poll-connection", { connectionId: row.id }, { singletonKey: row.id });
  }
  if (due.length > 0) console.log(`[scheduler] enqueued ${due.length} poll(s)`);
}
