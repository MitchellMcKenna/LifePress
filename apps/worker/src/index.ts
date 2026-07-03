import { loadConfig } from "@lifepress/core/config";
import { createQueue } from "@lifepress/core/queue";
import { createDb } from "@lifepress/db";
import { createLifepressFederation } from "@lifepress/federation";
import { configure, getConsoleSink } from "@logtape/logtape";
import postgres from "postgres";

const config = loadConfig();
await configure({
  sinks: { console: getConsoleSink() },
  loggers: [
    { category: "fedify", sinks: ["console"], lowestLevel: "info" },
    { category: ["logtape", "meta"], sinks: [], lowestLevel: "warning" },
  ],
});
const { db } = createDb(config.DATABASE_URL);
const sql = postgres(config.DATABASE_URL, { onnotice: () => {} });
const fed = createLifepressFederation({ db, sql, config });
const queue = createQueue(config.DATABASE_URL);

const controller = new AbortController();

async function main() {
  await queue.start();
  console.log("[worker] pg-boss started");

  // App job handlers (polling/ingest land here in M1)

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
