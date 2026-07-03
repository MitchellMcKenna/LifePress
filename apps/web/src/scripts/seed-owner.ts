/**
 * Dev seeding: create the owner user directly (no password — better-auth
 * signup owns credentials; this is for federation testing).
 * Usage: pnpm --filter @lifepress/web seed-owner <username> [name]
 */
import { loadConfig } from "@lifepress/core/config";
import { createDb, users } from "@lifepress/db";

const [username, name] = process.argv.slice(2);
if (!username) {
  console.error("usage: seed-owner <username> [name]");
  process.exit(1);
}

const config = loadConfig();
const { db, pool } = createDb(config.DATABASE_URL);

const [user] = await db
  .insert(users)
  .values({
    username,
    email: `${username}@${config.publicHost}`,
    name: name ?? username,
    isOwner: true,
  })
  .onConflictDoNothing()
  .returning();

console.log(user ? `created ${user.username} (${user.id})` : `user ${username} already exists`);
await pool.end();
