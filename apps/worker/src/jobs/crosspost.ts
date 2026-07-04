/**
 * crosspost-item — syndicate one native item to one publish-capable
 * connection (POSSE). Idempotent: skips if this connection already
 * syndicated the item.
 */
import { type ConnectionState, getConnector, htmlToText } from "@lifepress/connectors";
import {
  addSyndication,
  type Config,
  getFreshAccessToken,
  type TokenBroker,
} from "@lifepress/core";
import { connections, type Database, items, media, users } from "@lifepress/db";
import { eq } from "drizzle-orm";

export interface CrosspostJobData {
  itemId: number;
  connectionId: string;
}

export async function crosspostItem(
  db: Database,
  config: Config,
  broker: TokenBroker,
  fetchImpl: typeof fetch,
  data: CrosspostJobData,
) {
  const [row] = await db
    .select({ item: items, username: users.username })
    .from(items)
    .innerJoin(users, eq(items.userId, users.id))
    .where(eq(items.id, data.itemId))
    .limit(1);
  if (!row || row.item.deletedAt || row.item.visibility !== "public") return;
  const { item, username } = row;

  const existing = (item.syndications ?? []) as Array<{ connectionId: string }>;
  if (existing.some((s) => s.connectionId === data.connectionId)) return;

  const [conn] = await db
    .select()
    .from(connections)
    .where(eq(connections.id, data.connectionId))
    .limit(1);
  if (!conn || conn.userId !== item.userId) return;
  const connector = getConnector(conn.service);
  if (!connector?.publish) {
    console.error(`[crosspost] ${conn.service} has no publish capability`);
    return;
  }

  const mediaRows = await db.select().from(media).where(eq(media.itemId, item.id));
  const state: ConnectionState = {
    id: conn.id,
    userId: conn.userId,
    service: conn.service,
    config: (conn.config ?? {}) as Record<string, unknown>,
    etag: conn.etag,
    lastModified: conn.lastModified,
    cursor: conn.cursor,
  };

  const result = await connector.publish(
    {
      connection: state,
      fetch: fetchImpl,
      getFreshToken: () => getFreshAccessToken(db, config, broker, conn),
    },
    {
      text: item.bodyHtml ? htmlToText(item.bodyHtml) : (item.title ?? ""),
      title: item.verb === "link" ? (item.title ?? null) : null,
      canonicalUrl: `${config.PUBLIC_URL}/@${username}/items/${item.publicId}`,
      images: mediaRows.map((m) => ({
        url: m.url.startsWith("http") ? m.url : `${config.PUBLIC_URL}${m.url}`,
        alt: m.alt,
      })),
    },
  );

  await addSyndication(db, item.id, {
    service: conn.service,
    url: result.url,
    externalId: result.externalId,
    connectionId: conn.id,
  });
  console.log(`[crosspost] ${item.publicId} → ${conn.service}: ${result.url}`);
}
