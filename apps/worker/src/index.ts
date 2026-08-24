import { registerBuiltinConnectors } from "@lifepress/connectors";
import { createSafeFetch, createTokenBroker } from "@lifepress/core";
import { loadConfig } from "@lifepress/core/config";
import { createQueue } from "@lifepress/core/queue";
import { createDb } from "@lifepress/db";
import { createLifepressFederation } from "@lifepress/federation";
import { configure, getConsoleSink } from "@logtape/logtape";
import postgres from "postgres";
import { type CrosspostJobData, crosspostItem } from "./jobs/crosspost.ts";
import { type FederateJobData, federateDelete, federateItem } from "./jobs/federate.ts";
import { type FollowJobData, sendFollow, sendUnfollow } from "./jobs/follow.ts";
import { readerMaintenance } from "./jobs/maintenance.ts";
import { type PollJobData, pollConnection } from "./jobs/poll.ts";
import { type PushJobData, sendPush } from "./jobs/push.ts";
import { type ReaderPushJobData, sendReaderPush } from "./jobs/reader-push.ts";
import { schedulerTick } from "./jobs/scheduler.ts";

const config = loadConfig();
await configure({
  sinks: { console: getConsoleSink() },
  loggers: [
    { category: "fedify", sinks: ["console"], lowestLevel: "info" },
    { category: ["logtape", "meta"], sinks: [], lowestLevel: "warning" },
  ],
});
// See apps/web/src/index.ts — same three-pool structure, worker just needs
// fewer connections since it has no per-request concurrency.
const { db } = createDb(config.DATABASE_URL, { max: 2 });
const sql = postgres(config.DATABASE_URL, { onnotice: () => {}, max: 2 });
const queue = createQueue(config.DATABASE_URL, { max: 3 });
const fed = createLifepressFederation({ db, sql, config, jobQueue: queue });
const broker = createTokenBroker(config);
// SSRF-guarded fetch for all connector traffic (relaxed on http:// dev instances)
const safeFetch = createSafeFetch({ allowPrivate: config.PUBLIC_URL.startsWith("http://") });

const controller = new AbortController();

async function main() {
  registerBuiltinConnectors();
  await queue.start();
  console.log("[worker] pg-boss started");

  await queue.work<PollJobData>("poll-connection", (data) =>
    pollConnection(db, config, broker, queue, safeFetch, data),
  );
  await queue.work("scheduler-tick", () => schedulerTick(db, queue));
  await queue.schedule("scheduler-tick", "* * * * *");
  await queue.work("reader-maintenance", () => readerMaintenance(db));
  await queue.schedule("reader-maintenance", "17 4 * * *"); // daily 04:17 UTC
  await queue.work<FederateJobData>("federate-item", (data) => federateItem(db, fed, config, data));
  await queue.work<FederateJobData>("federate-delete", (data) =>
    federateDelete(db, fed, config, data),
  );
  await queue.work<CrosspostJobData>("crosspost-item", (data) =>
    crosspostItem(db, config, broker, safeFetch, data),
  );
  await queue.work<FollowJobData>("send-follow", (data) => sendFollow(db, fed, config, data));
  await queue.work<FollowJobData>("send-unfollow", (data) => sendUnfollow(db, fed, config, data));
  // Plain fetch for the relay: PUSH_RELAY_URL is operator config (often an
  // internal compose hostname), which the SSRF guard would wrongly block.
  await queue.work<PushJobData>("send-push", (data) => sendPush(db, config, fetch, data));
  await queue.work<ReaderPushJobData>("send-reader-push", (data) =>
    sendReaderPush(db, config, fetch, data),
  );
  console.log("[worker] polling scheduler + federation delivery active");

  // Fedify's message queue consumer: inbox processing + outbound delivery.
  console.log("[worker] starting federation queue");
  await fed.startQueue(null, { signal: controller.signal });
}

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, async () => {
    console.log(`[worker] ${signal} received, shutting down`);
    controller.abort();
    await queue.stop();
    await sql.end({ timeout: 5 });
    process.exit(0);
  });
}

main().catch((err) => {
  console.error("[worker] fatal", err);
  process.exit(1);
});
