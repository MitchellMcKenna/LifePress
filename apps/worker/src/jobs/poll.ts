/**
 * poll-connection — run one connection's connector for each enabled flow,
 * ingest new entries, persist cursor state, schedule the next poll adaptively.
 *
 * A connection can run multiple flows (social connectors): 'timeline' mirrors
 * your own posts to the public timeline, 'reader' reads your home feed into
 * the private inbox. Single-flow connections (RSS, one-mode social) keep the
 * original single-cursor path unchanged.
 */

import { type ConnectionState, getConnector, type PollResult } from "@lifepress/connectors";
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
/** Feeds with notifyOnNew stay fresh: a 4 h decay would stack on top of
 * iOS's own background-fetch latency and make notifications uselessly late. */
const NOTIFY_MAX_INTERVAL_S = 1800; // 30 min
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

  const flowKeys =
    Array.isArray(row.flows) && row.flows.length > 0 ? row.flows : [row.destination ?? "timeline"];
  const multi = flowKeys.length > 1;
  const isSocial = row.service === "mastodon" || row.service === "bluesky";
  const baseConfig = (row.config ?? {}) as Record<string, unknown>;
  const ingestCtx: IngestContext = {
    userId: row.userId,
    connectionId: row.id,
    service: row.service,
    filters: (baseConfig.filters ?? {}) as Record<string, unknown>,
  };

  const now = new Date();
  try {
    let createdCount = 0;
    let readerCreated = 0;
    let singleResult: PollResult | null = null;
    let mergedConfigPatch: Record<string, unknown> | null = null;
    let minIntervalS: number | undefined;
    const nextFlowCursors: Record<string, unknown> = { ...(row.flowCursors ?? {}) };

    for (const flowKey of flowKeys) {
      // Social connectors: reader flow = home timeline, timeline flow = own posts
      const feed = isSocial ? (flowKey === "reader" ? "home" : "user") : undefined;
      const flowConfig = feed ? { ...baseConfig, feed } : baseConfig;
      const state: ConnectionState = {
        id: row.id,
        userId: row.userId,
        service: row.service,
        config: flowConfig,
        // etag/lastModified only used by single-flow connectors (RSS)
        etag: multi ? null : row.etag,
        lastModified: multi ? null : row.lastModified,
        cursor: multi ? (nextFlowCursors[flowKey] ?? null) : row.cursor,
      };

      const result = await connector.poll({
        connection: state,
        fetch: fetchImpl,
        getFreshToken: () => getFreshAccessToken(db, config, broker, row),
      });
      if (!multi) singleResult = result;
      if (result.minIntervalS) minIntervalS = Math.max(minIntervalS ?? 0, result.minIntervalS);
      if (result.configPatch) {
        mergedConfigPatch = { ...(mergedConfigPatch ?? {}), ...result.configPatch };
      }

      for (const entry of result.entries) {
        try {
          const normalized = connector.normalize(entry, state);
          if (!normalized) continue;
          // Loop prevention: never re-ingest our own syndicated copies
          if (await isSyndicated(db, row.userId, normalized.externalId)) continue;
          const processed = await runIngestPipeline(normalized, ingestCtx);
          if (!processed) continue;
          if (flowKey === "reader") {
            // Private reading data — never touches the public timeline or federation
            const delivered = await deliverToInbox(db, processed, {
              userId: row.userId,
              connectionId: row.id,
              service: row.service,
              authorName: row.displayName,
            });
            if (delivered.status === "created") {
              createdCount++;
              readerCreated++;
            }
          } else {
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
          }
        } catch (err) {
          console.error(`[poll] entry failed (${row.service}/${flowKey}/${entry.id}):`, err);
        }
      }

      if (multi && result.cursor !== undefined) nextFlowCursors[flowKey] = result.cursor;
    }

    // Adaptive interval: reset on activity, decay when quiet, respect service minimum
    const currentInterval = row.pollIntervalS ?? BASE_INTERVAL_S;
    let nextInterval =
      createdCount > 0
        ? BASE_INTERVAL_S
        : Math.min(Math.round(currentInterval * 1.5), MAX_INTERVAL_S);
    if (row.notifyOnNew) nextInterval = Math.min(nextInterval, NOTIFY_MAX_INTERVAL_S);
    // Service-imposed minimum always wins (rate-limit protection)
    if (minIntervalS) nextInterval = Math.max(nextInterval, minIntervalS);

    await db
      .update(connections)
      .set({
        status: "active",
        ...(multi
          ? { flowCursors: nextFlowCursors }
          : {
              etag: singleResult?.etag !== undefined ? singleResult.etag : row.etag,
              lastModified:
                singleResult?.lastModified !== undefined
                  ? singleResult.lastModified
                  : row.lastModified,
              cursor: singleResult?.cursor !== undefined ? singleResult.cursor : row.cursor,
            }),
        ...(mergedConfigPatch ? { config: { ...baseConfig, ...mergedConfigPatch } } : {}),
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

    // Per-feed opt-in push for new reader items. Debounced: the singleton key
    // collapses bursts (multi-entry polls, several feeds in one scheduler tick)
    // into one push per user per window.
    if (readerCreated > 0 && row.notifyOnNew) {
      await queue.send(
        "send-reader-push",
        { userId: row.userId },
        { singletonKey: `reader-push-${row.userId}`, startAfter: 60 },
      );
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
