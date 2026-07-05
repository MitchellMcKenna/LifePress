/**
 * M5 Reader round-trip test — deliver-test with roles INVERTED:
 * an ephemeral "author" actor that WE follow. Asserts the full inbound chain:
 *   send-follow job → author receives Follow → replies Accept → state=accepted
 *   → author sends Create/Update/Announce/Delete → inbox_items reflects each.
 * Requires web + worker running. Exits 0 on success.
 *
 * Usage: pnpm --filter @lifepress/web reader-test
 */
import {
  createFederation,
  generateCryptoKeyPair,
  InProcessMessageQueue,
  MemoryKvStore,
} from "@fedify/fedify";
import {
  Accept,
  Announce,
  Create,
  Delete,
  Follow,
  Note,
  Person,
  Update,
} from "@fedify/fedify/vocab";
import { serve } from "@hono/node-server";
import { Temporal } from "@js-temporal/polyfill";
import { createQueue, loadConfig } from "@lifepress/core";
import { createDb, following, inboxItems, users } from "@lifepress/db";
import { and, eq, like } from "drizzle-orm";
import { configureLogging } from "../logging.ts";

await configureLogging("info");
const PORT = 3001;
const AUTHOR_BASE = `http://localhost:${PORT}`;
const config = loadConfig();
const { db, pool } = createDb(config.DATABASE_URL);
const queue = createQueue(config.DATABASE_URL);
await queue.start();

const [owner] = await db.select().from(users).where(eq(users.isOwner, true)).limit(1);
if (!owner) throw new Error("no owner user — run the setup flow first");
const ownerId = owner.id;
const ownerInbox = new URL(`${config.PUBLIC_URL}/inbox`); // shared inbox — the real routing path

const keyPairs = [
  await generateCryptoKeyPair("RSASSA-PKCS1-v1_5"),
  await generateCryptoKeyPair("Ed25519"),
];
const fed = createFederation<null>({
  kv: new MemoryKvStore(),
  queue: new InProcessMessageQueue(),
  allowPrivateAddress: true,
});

// Per-run nonce: fedify's KV dedupes previously-seen activity/object ids,
// so fixed ids silently no-op on reruns.
const RUN = Date.now().toString(36);
const NOTE_1 = new URL(`${AUTHOR_BASE}/notes/${RUN}-1`);
const NOTE_2 = new URL(`${AUTHOR_BASE}/notes/${RUN}-2`);

fed
  .setActorDispatcher("/users/{identifier}", async (ctx, identifier) => {
    if (identifier !== "author") return null;
    const keys = await ctx.getActorKeyPairs(identifier);
    return new Person({
      id: ctx.getActorUri(identifier),
      preferredUsername: identifier,
      name: "Reader Test Author",
      inbox: ctx.getInboxUri(identifier),
      publicKey: keys[0]?.cryptographicKey ?? null,
      assertionMethods: keys.map((k) => k.multikey),
    });
  })
  .setKeyPairsDispatcher(async () => keyPairs);

// Serve the boosted note so Announce dereference works
fed.setObjectDispatcher(Note, "/notes/{id}", async (ctx, { id }) => {
  if (id !== `${RUN}-2`) return null;
  return new Note({
    id: NOTE_2,
    attribution: ctx.getActorUri("author"),
    content: "<p>The boosted note</p>",
    published: Temporal.Instant.from(new Date().toISOString()),
  });
});

let step = "follow";

fed.setInboxListeners("/users/{identifier}/inbox", "/inbox").on(Follow, async (ctx, follow) => {
  console.log(`✔ author received Follow: ${follow.id?.href}`);
  if (!follow.id?.href.includes("#follows/")) {
    console.error("✖ Follow id is not the deterministic fragment");
    return fail();
  }
  await ctx.sendActivity(
    { identifier: "author" },
    { id: follow.actorId as URL, inboxId: ownerInbox },
    new Accept({
      id: new URL(`#accepts/${crypto.randomUUID()}`, ctx.getActorUri("author")),
      actor: ctx.getActorUri("author"),
      object: follow,
    }),
  );
  console.log("  Accept sent; waiting for state=accepted…");
});

const actorCtx = () => fed.createContext(new URL(AUTHOR_BASE), null);
const recipient = {
  id: new URL(`${config.PUBLIC_URL}/users/${owner.username}`),
  inboxId: ownerInbox,
};

async function sendCreate() {
  step = "create";
  const ctx = actorCtx();
  await ctx.sendActivity(
    { identifier: "author" },
    recipient,
    new Create({
      id: new URL(`#creates/${RUN}`, ctx.getActorUri("author")),
      actor: ctx.getActorUri("author"),
      object: new Note({
        id: NOTE_1,
        attribution: ctx.getActorUri("author"),
        content: "<p>Hello from the reader test <script>alert(1)</script></p>",
        published: Temporal.Instant.from(new Date().toISOString()),
      }),
    }),
  );
  console.log("→ Create sent");
}

async function sendUpdate() {
  step = "update";
  const ctx = actorCtx();
  await ctx.sendActivity(
    { identifier: "author" },
    recipient,
    new Update({
      id: new URL(`#updates/${RUN}`, ctx.getActorUri("author")),
      actor: ctx.getActorUri("author"),
      object: new Note({
        id: NOTE_1,
        attribution: ctx.getActorUri("author"),
        content: "<p>EDITED content</p>",
        published: Temporal.Instant.from(new Date().toISOString()),
      }),
    }),
  );
  console.log("→ Update sent");
}

async function sendAnnounce() {
  step = "announce";
  const ctx = actorCtx();
  await ctx.sendActivity(
    { identifier: "author" },
    recipient,
    new Announce({
      id: new URL(`#announces/${RUN}`, ctx.getActorUri("author")),
      actor: ctx.getActorUri("author"),
      object: NOTE_2,
    }),
  );
  console.log("→ Announce sent");
}

async function sendDelete() {
  step = "delete";
  const ctx = actorCtx();
  await ctx.sendActivity(
    { identifier: "author" },
    recipient,
    new Delete({
      id: new URL(`#deletes/${RUN}`, ctx.getActorUri("author")),
      actor: ctx.getActorUri("author"),
      object: NOTE_1,
    }),
  );
  console.log("→ Delete sent");
}

async function poll<T>(what: string, fn: () => Promise<T | null>): Promise<T> {
  for (let i = 0; i < 40; i++) {
    const result = await fn();
    if (result != null) return result;
    await new Promise((r) => setTimeout(r, 500));
  }
  console.error(`✖ timed out waiting for ${what} (step=${step})`);
  return fail();
}

async function fail(): Promise<never> {
  await cleanup();
  process.exit(1);
}

async function cleanup() {
  // remove test rows so re-runs are clean
  await db
    .delete(following)
    .where(and(eq(following.userId, ownerId), like(following.actorUri, `${AUTHOR_BASE}%`)));
  await db
    .delete(inboxItems)
    .where(and(eq(inboxItems.userId, ownerId), like(inboxItems.externalId, `%localhost:${PORT}%`)));
  await queue.stop();
  await pool.end();
  server.close();
}

const server = serve(
  { port: PORT, fetch: (req) => fed.fetch(req, { contextData: null }) },
  async () => {
    console.log(`author actor on :${PORT}; owner follows it via the API path…`);
    // pre-clean any leftovers from a failed prior run
    await db
      .delete(following)
      .where(and(eq(following.userId, ownerId), like(following.actorUri, `${AUTHOR_BASE}%`)));
    await db
      .delete(inboxItems)
      .where(
        and(eq(inboxItems.userId, ownerId), like(inboxItems.externalId, `%localhost:${PORT}%`)),
      );

    // 1. Insert following row (what POST /following does) + enqueue send-follow
    const [row] = await db
      .insert(following)
      .values({
        userId: ownerId,
        actorUri: `${AUTHOR_BASE}/users/author`,
        handle: `@author@localhost:${PORT}`,
        name: "Reader Test Author",
        url: `${AUTHOR_BASE}/users/author`,
        inboxUrl: `${AUTHOR_BASE}/users/author/inbox`,
        state: "pending",
      })
      .returning({ id: following.id });
    if (!row) throw new Error("insert failed");
    await queue.send("send-follow", { followingId: row.id }, { singletonKey: `follow-${row.id}` });

    // 2. accepted?
    await poll("state=accepted", async () => {
      const [r] = await db.select().from(following).where(eq(following.id, row.id)).limit(1);
      return r?.state === "accepted" ? r : null;
    });
    console.log("✔ following state=accepted");

    // 3. Create → inbox item (sanitized)
    await sendCreate();
    const item = await poll("inbox item", async () => {
      const [r] = await db
        .select()
        .from(inboxItems)
        .where(and(eq(inboxItems.userId, ownerId), eq(inboxItems.externalId, NOTE_1.href)))
        .limit(1);
      return r ?? null;
    });
    if (item.bodyHtml?.includes("<script>")) {
      console.error("✖ sanitization failed — script tag survived");
      await fail();
    }
    console.log(`✔ Create landed in inbox_items (sanitized, author=${item.authorName})`);

    // 4. Update → content changed
    await sendUpdate();
    await poll("updated content", async () => {
      const [r] = await db
        .select()
        .from(inboxItems)
        .where(and(eq(inboxItems.userId, ownerId), eq(inboxItems.externalId, NOTE_1.href)))
        .limit(1);
      return r?.bodyHtml?.includes("EDITED") ? r : null;
    });
    console.log("✔ Update applied");

    // 5. Announce → boost row with attribution
    await sendAnnounce();
    const boost = await poll("boost row", async () => {
      const [r] = await db
        .select()
        .from(inboxItems)
        .where(
          and(eq(inboxItems.userId, ownerId), like(inboxItems.externalId, `%#announces/${RUN}`)),
        )
        .limit(1);
      return r ?? null;
    });
    if (!boost.boostedBy) {
      console.error("✖ boost row missing boostedBy");
      await fail();
    }
    console.log("✔ Announce stored with boost attribution");

    // 6. Delete → tombstoned
    await sendDelete();
    await poll("tombstone", async () => {
      const [r] = await db
        .select()
        .from(inboxItems)
        .where(and(eq(inboxItems.userId, ownerId), eq(inboxItems.externalId, NOTE_1.href)))
        .limit(1);
      return r?.deletedAt ? r : null;
    });
    console.log("✔ Delete tombstoned the item");

    console.log("\n✔✔ M5 reader round-trip PASSED");
    await cleanup();
    process.exit(0);
  },
);

setTimeout(async () => {
  console.error(`✖ global timeout (90s) at step=${step}`);
  await cleanup();
  process.exit(1);
}, 90_000);
