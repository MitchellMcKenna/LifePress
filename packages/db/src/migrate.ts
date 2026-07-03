/**
 * Runs pending migrations. Safe to run concurrently (e.g. web + worker booting
 * together): guarded by a Postgres advisory lock.
 */
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { createDb } from "./index.ts";

const DEFAULT_MIGRATIONS_FOLDER = new URL("../migrations", import.meta.url).pathname;

export async function runMigrations(
  databaseUrl: string,
  migrationsFolder: string = DEFAULT_MIGRATIONS_FOLDER,
) {
  const { db, pool } = createDb(databaseUrl);
  const client = await pool.connect();
  try {
    await client.query("SELECT pg_advisory_lock($1)", [746_357_735]);
    await migrate(db, { migrationsFolder });
  } finally {
    await client.query("SELECT pg_advisory_unlock($1)", [746_357_735]);
    client.release();
    await pool.end();
  }
}

// CLI entrypoint: pnpm --filter @lifepress/db db:migrate
if (process.argv[1]?.endsWith("migrate.ts") || process.argv[1]?.endsWith("migrate.js")) {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL is required");
    process.exit(1);
  }
  runMigrations(url)
    .then(() => {
      console.log("migrations applied");
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
