/**
 * send-push — deliver a content-free push for a user's unread notifications
 * via the relay (instances hold no Apple credentials). No-op unless
 * PUSH_RELAY_URL is configured and the user registered a device.
 */
import type { Config } from "@lifepress/core";
import { type Database, notifications, pushDevices } from "@lifepress/db";
import { and, count, eq, isNull } from "drizzle-orm";

export interface PushJobData {
  userId: string;
}

export async function sendPush(
  db: Database,
  config: Config,
  fetchImpl: typeof fetch,
  data: PushJobData,
): Promise<void> {
  if (!config.PUSH_RELAY_URL) return;
  const devices = await db
    .select({ deviceToken: pushDevices.deviceToken })
    .from(pushDevices)
    .where(and(eq(pushDevices.userId, data.userId), eq(pushDevices.platform, "ios")));
  if (devices.length === 0) return;
  const [unread] = await db
    .select({ value: count() })
    .from(notifications)
    .where(and(eq(notifications.userId, data.userId), isNull(notifications.readAt)));
  const badge = unread?.value ?? 0;
  if (badge === 0) return;

  const res = await fetchImpl(`${config.PUBLIC_URL ? "" : ""}${config.PUSH_RELAY_URL}/push`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      instance: config.PUBLIC_URL,
      deviceTokens: devices.map((d) => d.deviceToken),
      // Content-free by design: self-hosted users' content never transits the relay
      payload: {
        aps: {
          alert: badge === 1 ? "New activity on your stream" : `${badge} new notifications`,
          badge,
          sound: "default",
        },
        route: "#/notifications",
      },
    }),
  });
  if (!res.ok) throw new Error(`push relay replied HTTP ${res.status}`);
  console.log(`[push] sent to ${devices.length} device(s) for user ${data.userId}`);
}
