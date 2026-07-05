/**
 * poll-connection — run one connection's connector, ingest new entries,
 * persist cursor state, and schedule the next poll adaptively.
 */

import { type ConnectionState, getConnector } from "@lifepress/connectors";
import {
  type Config,
  deliverToInbox,
  getFreshAccessToken,
  type IngestContext,
  isSyndicated,
  type JobQueue,
  publishItem,
  runIngestPipeline,
  type TokenBroker,
} from "@lifepress/core";
import { connections, type Database } from "@lifepress/db";
import { eq } from "drizzle-orm";

const BASE_INTERVAL_S = 900; // 15 min
const MAX_INTERVAL_S = 14_400; // 4 h
const MAX_ERROR_INTERVAL_S = 86_400; // 24 h
const ERROR_LIMIT = 5;

export interface PollJobData {
  connectionId: string;
}

export async function pollConnection(
  db: Database,
  config: Config,
  broker: TokenBroker,
  queue: JobQueue,
  fetchImpl: typeof fetch,
  data: PollJobData,
) {
  const [row] = await db
    .select()
    .from(connections)
    .where(eq(connections.id, data.connectionId))
    .limit(1);
  if (!row || row.status === "paused") return;

  const connector = getConnector(row.service);
  if (!connector) {
    console.error(`[poll] no connector registered for service "${row.service}"`);
    return;
  }

  const state: ConnectionState = {
    id: row.id,
    userId: row.userId,
    service: row.service,
    config: (row.config ?? {}) as Record<string, unknown>,
    etag: row.etag,
    lastModified: row.lastModified,
    cursor: row.cursor,
  };

  const now = new Date();
  try {
    const result = await connector.poll({
      connection: state,
      fetch: fetchImpl,
      getFreshToken: () => getFreshAccessToken(db, config, broker, row),
    });

    let createdCount = 0;
    const ingestCtx: IngestContext = {
      userId: row.userId,
      connectionId: row.id,
      service: row.service,
      filters: (state.config.filters ?? {}) as Record<string, unknown>,
    };
    for (const entry of result.entries) {
      try {
        const normalized = connector.normalize(entry, state);
        if (!normalized) continue;
        // Loop prevention: never re-ingest our own syndicated copies
        if (await isSyndicated(db, row.userId, normalized.externalId)) continue;
        const processed = await runIngestPipeline(normalized, ingestCtx);
        if (!processed) continue;
        if (row.destination === "reader") {
          // Private reading data — never touches the public timeline or federation
          const delivered = await deliverToInbox(db, processed, {
            userId: row.userId,
            connectionId: row.id,
            service: row.service,
            authorName: row.displayName,
          });
          if (delivered.status === "created") createdCount++;
          continue;
        }
        const published = await publishItem(db, processed, ingestCtx);
        if (published.status === "created") {
          createdCount++;
          if (published.itemId != null) {
            await queue.send(
              "federate-item",
              { itemId: published.itemId },
              { singletonKey: `federate-${published.itemId}` },
            );
          }
        }
      } catch (err) {
        console.error(`[poll] entry failed (${row.service}/${entry.id}):`, err);
      }
    }

    // Adaptive interval: reset on activity, decay when quiet, respect service minimum
    const currentInterval = row.pollIntervalS ?? BASE_INTERVAL_S;
    let nextInterval =
      createdCount > 0
        ? BASE_INTERVAL_S
        : Math.min(Math.round(currentInterval * 1.5), MAX_INTERVAL_S);
    if (result.minIntervalS) nextInterval = Math.max(nextInterval, result.minIntervalS);

    await db
      .update(connections)
      .set({
        status: "active",
        etag: result.etag !== undefined ? result.etag : row.etag,
        lastModified: result.lastModified !== undefined ? result.lastModified : row.lastModified,
        cursor: result.cursor !== undefined ? result.cursor : row.cursor,
        ...(result.configPatch
          ? { config: { ...(state.config ?? {}), ...result.configPatch } }
          : {}),
        pollIntervalS: nextInterval,
        nextPollAt: new Date(now.getTime() + nextInterval * 1000),
        lastPolledAt: now,
        lastSuccessAt: now,
        errorCount: 0,
        lastError: null,
        updatedAt: now,
      })
      .where(eq(connections.id, row.id));

    if (createdCount > 0) {
      console.log(`[poll] ${row.service}:${row.id} ingested ${createdCount} new item(s)`);
    }
  } catch (err) {
    const errorCount = (row.errorCount ?? 0) + 1;
    const backoff = Math.min(BASE_INTERVAL_S * 2 ** errorCount, MAX_ERROR_INTERVAL_S);
    await db
      .update(connections)
      .set({
        errorCount,
        lastError: err instanceof Error ? err.message : String(err),
        status: errorCount >= ERROR_LIMIT ? "error" : row.status,
        nextPollAt: new Date(now.getTime() + backoff * 1000),
        lastPolledAt: now,
        updatedAt: now,
      })
      .where(eq(connections.id, row.id));
    console.error(`[poll] ${row.service}:${row.id} failed (attempt ${errorCount}):`, err);
  }
}
