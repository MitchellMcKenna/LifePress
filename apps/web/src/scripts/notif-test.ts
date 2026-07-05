/**
 * Notifications round-trip: an ephemeral actor follows the owner, then likes,
 * boosts, and replies to one of the owner's items. Asserts a notification row
 * per interaction. Requires web + worker running. Exits 0 on success.
 *
 * Usage: pnpm --filter @lifepress/web notif-test
 */
import {
  createFederation,
  generateCryptoKeyPair,
  InProcessMessageQueue,
  MemoryKvStore,
} from "@fedify/fedify";
import { Announce, Create, Follow, Like, Note, Person } from "@fedify/fedify/vocab";
import { serve } from "@hono/node-server";
import { Temporal } from "@js-temporal/polyfill";
import { createQueue, loadConfig, publishItem } from "@lifepress/core";
import { createDb, notifications, users } from "@lifepress/db";
import { and, eq, like as likeOp } from "drizzle-orm";
import { configureLogging } from "../logging.ts";

await configureLogging("info");
const PORT = 3001;
const REACTOR = `http://localhost:${PORT}`;
const config = loadConfig();
const { db, pool } = createDb(config.DATABASE_URL);
const queue = createQueue(config.DATABASE_URL);
await queue.start();

const [owner] = await db.select().from(users).where(eq(users.isOwner, true)).limit(1);
if (!owner) throw new Error("no owner");
const ownerId = owner.id;
const ownerInbox = new URL(`${config.PUBLIC_URL}/inbox`);
const RUN = Date.now().toString(36);

await db
  .delete(notifications)
  .where(and(eq(notifications.userId, ownerId), likeOp(notifications.actorUri, `${REACTOR}%`)));

// Publish an owner item to react to
const marker = `notif-test target ${RUN}`;
const published = await publishItem(
  db,
  {
    externalId: `notif-test-${RUN}`,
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
if (published.status !== "created" || !published.publicId) throw new Error("publish failed");
const itemUri = new URL(`${config.PUBLIC_URL}/users/${owner.username}/items/${published.publicId}`);
console.log(`published target item ${itemUri.href}`);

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
  .setActorDispatcher("/users/{identifier}", async (ctx, id) => {
    if (id !== "reactor") return null;
    const keys = await ctx.getActorKeyPairs(id);
    return new Person({
      id: ctx.getActorUri(id),
      preferredUsername: id,
      name: "Reactor McTest",
      inbox: ctx.getInboxUri(id),
      publicKey: keys[0]?.cryptographicKey ?? null,
      assertionMethods: keys.map((k) => k.multikey),
    });
  })
  .setKeyPairsDispatcher(async () => keyPairs);
fed.setInboxListeners("/users/{identifier}/inbox", "/inbox");

async function poll(type: string): Promise<boolean> {
  for (let i = 0; i < 30; i++) {
    const [row] = await db
      .select()
      .from(notifications)
      .where(
        and(
          eq(notifications.userId, ownerId),
          eq(notifications.type, type),
          likeOp(notifications.actorUri, `${REACTOR}%`),
        ),
      )
      .limit(1);
    if (row) return true;
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

async function cleanup() {
  await db
    .delete(notifications)
    .where(and(eq(notifications.userId, ownerId), likeOp(notifications.actorUri, `${REACTOR}%`)));
  await queue.stop();
  await pool.end();
  server.close();
}

const server = serve(
  { port: PORT, fetch: (req) => fed.fetch(req, { contextData: null }) },
  async () => {
    const ctx = fed.createContext(new URL(REACTOR), null);
    const actor = ctx.getActorUri("reactor");
    const recipient = {
      id: new URL(`${config.PUBLIC_URL}/users/${owner.username}`),
      inboxId: ownerInbox,
    };
    const send = (a: Parameters<typeof ctx.sendActivity>[2]) =>
      ctx.sendActivity({ identifier: "reactor" }, recipient, a);

    await send(new Follow({ id: new URL(`#f/${RUN}`, actor), actor, object: recipient.id }));
    await send(new Like({ id: new URL(`#l/${RUN}`, actor), actor, object: itemUri }));
    await send(new Announce({ id: new URL(`#a/${RUN}`, actor), actor, object: itemUri }));
    await send(
      new Create({
        id: new URL(`#c/${RUN}`, actor),
        actor,
        object: new Note({
          id: new URL(`${REACTOR}/notes/${RUN}`),
          attribution: actor,
          replyTarget: itemUri,
          content: "<p>great post!</p>",
          published: Temporal.Instant.from(new Date().toISOString()),
        }),
      }),
    );
    console.log("sent follow, like, announce, reply — waiting for notifications…");

    const results: Record<string, boolean> = {};
    for (const t of ["follow", "like", "boost", "reply"]) results[t] = await poll(t);
    for (const [t, ok] of Object.entries(results)) console.log(`  ${ok ? "✔" : "✖"} ${t}`);
    const pass = Object.values(results).every(Boolean);
    console.log(pass ? "\n✔✔ NOTIFICATIONS round-trip PASSED" : "\n✖ FAILED");
    await cleanup();
    process.exit(pass ? 0 : 1);
  },
);

setTimeout(async () => {
  console.error("✖ timeout (90s)");
  await cleanup();
  process.exit(1);
}, 90_000);
