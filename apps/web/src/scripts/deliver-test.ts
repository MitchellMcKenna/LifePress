/**
 * M2 round-trip test: ephemeral actor follows the owner, a test item is
 * published + queued for federation, and the tester must receive the Create.
 * Requires web + worker running. Exits 0 on success.
 *
 * Usage: pnpm --filter @lifepress/web deliver-test
 */
import {
  createFederation,
  generateCryptoKeyPair,
  InProcessMessageQueue,
  MemoryKvStore,
} from "@fedify/fedify";
import { Accept, Create, Follow, Note, Person } from "@fedify/fedify/vocab";
import { serve } from "@hono/node-server";
import { createQueue, loadConfig, publishItem } from "@lifepress/core";
import { createDb, users } from "@lifepress/db";
import { eq } from "drizzle-orm";
import { configureLogging } from "../logging.ts";

await configureLogging("info");
const PORT = 3001;
const config = loadConfig();
const { db, pool } = createDb(config.DATABASE_URL);
const queue = createQueue(config.DATABASE_URL);
await queue.start();

const [owner] = await db.select().from(users).where(eq(users.isOwner, true)).limit(1);
if (!owner) throw new Error("no owner user — run the setup flow first");
// plain consts so hoisted functions below see narrowed values
const ownerId = owner.id;
const ownerUsername = owner.username;
const target = new URL(`${config.PUBLIC_URL}/users/${ownerUsername}`);

const keyPairs = [
  await generateCryptoKeyPair("RSASSA-PKCS1-v1_5"),
  await generateCryptoKeyPair("Ed25519"),
];
const fed = createFederation<null>({
  kv: new MemoryKvStore(),
  queue: new InProcessMessageQueue(),
  allowPrivateAddress: true,
});
fed
  .setActorDispatcher("/users/{identifier}", async (ctx, identifier) => {
    if (identifier !== "tester") return null;
    const keys = await ctx.getActorKeyPairs(identifier);
    return new Person({
      id: ctx.getActorUri(identifier),
      preferredUsername: identifier,
      inbox: ctx.getInboxUri(identifier),
      publicKey: keys[0]?.cryptographicKey ?? null,
      assertionMethods: keys.map((k) => k.multikey),
    });
  })
  .setKeyPairsDispatcher(async () => keyPairs);

let followed = false;
fed
  .setInboxListeners("/users/{identifier}/inbox", "/inbox")
  .on(Accept, async () => {
    console.log("✔ Follow accepted — publishing test item");
    followed = true;
    const publicId = await publishTestItem();
    console.log(`  item ${publicId} published + federate-item queued; waiting for Create…`);
  })
  .on(Create, async (ctx, create) => {
    const object = await create.getObject(ctx);
    if (object instanceof Note) {
      console.log(`✔ Create received: ${object.id?.href}`);
      console.log(`  content: ${object.content?.toString().slice(0, 80)}`);
      await cleanup();
      process.exit(0);
    }
  });

async function publishTestItem(): Promise<string> {
  const marker = `M2 delivery test ${Date.now()}`;
  const result = await publishItem(
    db,
    {
      externalId: `deliver-test-${Date.now()}`,
      verb: "posted",
      objectType: "Note",
      as2: { type: "Note", content: `<p>${marker}</p>` },
      publishedAt: new Date(),
      bodyHtml: `<p>${marker}</p>`,
      title: null,
      tags: [],
    },
    { userId: ownerId, connectionId: null, service: "native", filters: {} },
  );
  if (result.status !== "created" || result.itemId == null) throw new Error("publish failed");
  await queue.send(
    "federate-item",
    { itemId: result.itemId },
    { singletonKey: `federate-${result.itemId}` },
  );
  return result.publicId ?? String(result.itemId);
}

async function cleanup() {
  await queue.stop();
  await pool.end();
  server.close();
}

const server = serve(
  { port: PORT, fetch: (req) => fed.fetch(req, { contextData: null }) },
  async (info) => {
    console.log(`tester actor on :${info.port}; following @${ownerUsername}…`);
    const ctx = fed.createContext(new URL(`http://localhost:${PORT}`), null);
    await ctx.sendActivity(
      { identifier: "tester" },
      { id: target, inboxId: new URL(`${target.href}/inbox`) },
      new Follow({
        id: new URL(`#follows/${crypto.randomUUID()}`, ctx.getActorUri("tester")),
        actor: ctx.getActorUri("tester"),
        object: target,
      }),
    );
  },
);

setTimeout(async () => {
  console.error(`✖ timed out (60s) — ${followed ? "no Create received" : "no Accept received"}`);
  await cleanup();
  process.exit(1);
}, 60_000);
