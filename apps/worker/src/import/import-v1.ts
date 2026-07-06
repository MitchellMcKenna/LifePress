/**
 * Import a LifePress 1.0 archive into v2.
 *
 * Usage (from the worker package dir, or in the deployed worker container):
 *   tsx src/import/import-v1.ts <export.ndjson> [--username <name>] [--dry-run]
 *
 * Input is newline-delimited JSON, one v1 row per line (items LEFT JOIN feeds):
 *   {"id":1,"date":1234567890,"title":"...","content":"<p>..</p>",
 *    "permalink":"https://..","feed_domain":"twitter.com"}
 *
 * Produce it on the v1 host with (MySQL 5.7+/MariaDB 10.2+):
 *   SELECT JSON_OBJECT('id',i.ID,'date',i.item_date,'title',i.item_title,
 *     'content',i.item_content,'permalink',i.item_permalink,
 *     'feed_domain',f.feed_domain)
 *   FROM items i LEFT JOIN feeds f ON f.feed_id=i.item_feed_id
 *   WHERE i.item_status='publish' AND i.item_date>0;
 *
 * Re-runnable: publishItem() dedups on (user, service, external_id) and every
 * imported row's external_id is `v1:<id>`, so a second run inserts nothing new.
 */
import { readFile } from "node:fs/promises";
import { publishItem } from "@lifepress/core";
import { loadConfig } from "@lifepress/core/config";
import { createDb, users } from "@lifepress/db";
import { eq } from "drizzle-orm";
import { mapV1Row, serviceFor, type V1Row } from "./v1-map.ts";

async function main() {
  const args = process.argv.slice(2);
  const file = args.find((a) => !a.startsWith("--"));
  const usernameArg = argValue(args, "--username");
  const dryRun = args.includes("--dry-run");
  if (!file) {
    console.error(
      "usage: tsx src/import/import-v1.ts <export.ndjson> [--username <name>] [--dry-run]",
    );
    process.exit(1);
  }

  const config = loadConfig();
  const { db } = createDb(config.DATABASE_URL);

  const owner = usernameArg
    ? (await db.select().from(users).where(eq(users.username, usernameArg)).limit(1))[0]
    : (await db.select().from(users).where(eq(users.isOwner, true)).limit(1))[0];
  if (!owner) {
    console.error(usernameArg ? `no user @${usernameArg}` : "no owner user found");
    process.exit(1);
  }

  const lines = (await readFile(file, "utf8")).split("\n").filter((l) => l.trim());
  console.log(`[import-v1] ${lines.length} rows → @${owner.username}${dryRun ? " (dry run)" : ""}`);

  const perService = new Map<string, number>();
  let created = 0;
  let duplicate = 0;
  let skipped = 0;

  for (const line of lines) {
    let row: V1Row;
    try {
      row = JSON.parse(line);
    } catch {
      skipped++;
      continue;
    }
    const item = mapV1Row(row);
    if (!item) {
      skipped++;
      continue;
    }
    const service = serviceFor(row.feed_domain);
    if (dryRun) {
      perService.set(service, (perService.get(service) ?? 0) + 1);
      created++;
      continue;
    }
    const result = await publishItem(db, item, {
      userId: owner.id,
      connectionId: null,
      service,
      filters: {},
    });
    if (result.status === "created") {
      created++;
      perService.set(service, (perService.get(service) ?? 0) + 1);
    } else {
      duplicate++;
    }
  }

  console.log(`[import-v1] created ${created}, duplicate ${duplicate}, skipped ${skipped}`);
  const tally = [...perService.entries()].sort((a, b) => b[1] - a[1]);
  for (const [service, n] of tally) console.log(`  ${service.padEnd(16)} ${n}`);
  process.exit(0);
}

function argValue(args: string[], flag: string): string | undefined {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : undefined;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
