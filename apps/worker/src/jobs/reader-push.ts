/**
 * send-reader-push — content-free push when notify-enabled feeds ingest new
 * reader items. Debounced upstream (poll.ts singleton). No-op unless
 * PUSH_RELAY_URL is configured and the user registered a device.
 */
import type { Config } from "@lifepress/core";
import { connections, type Database, inboxItems, pushDevices } from "@lifepress/db";
import { and, count, eq, isNull } from "drizzle-orm";

export interface ReaderPushJobData {
  userId: string;
}

export async function sendReaderPush(
  db: Database,
  config: Config,
  fetchImpl: typeof fetch,
  data: ReaderPushJobData,
): Promise<void> {
  if (!config.PUSH_RELAY_URL) return;
  const devices = await db
    .select({ deviceToken: pushDevices.deviceToken })
    .from(pushDevices)
    .where(and(eq(pushDevices.userId, data.userId), eq(pushDevices.platform, "ios")));
  if (devices.length === 0) return;

  // Unread items from notify-enabled feeds only — the debounce window means
  // this counts everything the burst ingested, not just the triggering entry
  const [unread] = await db
    .select({ value: count() })
    .from(inboxItems)
    .innerJoin(connections, eq(inboxItems.connectionId, connections.id))
    .where(
      and(
        eq(inboxItems.userId, data.userId),
        eq(connections.notifyOnNew, true),
        isNull(inboxItems.readAt),
        isNull(inboxItems.deletedAt),
      ),
    );
  const fresh = unread?.value ?? 0;
  if (fresh === 0) return;

  const res = await fetchImpl(`${config.PUSH_RELAY_URL}/push`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      instance: config.PUBLIC_URL,
      deviceTokens: devices.map((d) => d.deviceToken),
      // Content-free by design: self-hosted users' content never transits the relay
      payload: {
        aps: {
          alert: fresh === 1 ? "New item in your reader" : `${fresh} unread items in your reader`,
          sound: "default",
        },
        route: "#/reader",
      },
    }),
  });
  if (!res.ok) throw new Error(`push relay replied HTTP ${res.status}`);
  console.log(`[reader-push] sent to ${devices.length} device(s) for user ${data.userId}`);
}
