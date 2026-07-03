/**
 * Federation round-trip test: spins up a second in-memory Fedify actor on
 * :3001, sends a signed Follow to the target actor, and waits for the Accept.
 * Exits 0 on Accept, 1 on timeout.
 *
 * Usage: pnpm --filter @lifepress/web follow-test [actor-uri]
 */
import {
  createFederation,
  generateCryptoKeyPair,
  InProcessMessageQueue,
  MemoryKvStore,
} from "@fedify/fedify";
import { Accept, Follow, Person } from "@fedify/fedify/vocab";
import { serve } from "@hono/node-server";
import { configureLogging } from "../logging.ts";

await configureLogging("info");

const PORT = 3001;
const target = new URL(process.argv[2] ?? "http://localhost:3000/users/mitch");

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
      name: "Follow Tester",
      inbox: ctx.getInboxUri(identifier),
      publicKey: keys[0]?.cryptographicKey ?? null,
      assertionMethods: keys.map((k) => k.multikey),
    });
  })
  .setKeyPairsDispatcher(async () => keyPairs);

fed.setInboxListeners("/users/{identifier}/inbox", "/inbox").on(Accept, async (ctx, accept) => {
  const object = await accept.getObject(ctx);
  console.log(`✔ Accept received from ${accept.actorId?.href}`);
  console.log(`  accepted: ${object instanceof Follow ? "our Follow" : "unknown object"}`);
  process.exit(0);
});

const server = serve(
  { port: PORT, fetch: (req) => fed.fetch(req, { contextData: null }) },
  async (info) => {
    console.log(`tester actor listening on :${info.port}`);
    const ctx = fed.createContext(new URL(`http://localhost:${PORT}`), null);
    await ctx.sendActivity(
      { identifier: "tester" },
      { id: target, inboxId: new URL(`${target.href}/inbox`) },
      new Follow({
        // Fragment id: dereferences to the actor doc instead of 404ing
        id: new URL(`#follows/${crypto.randomUUID()}`, ctx.getActorUri("tester")),
        actor: ctx.getActorUri("tester"),
        object: target,
      }),
    );
    console.log(`Follow sent to ${target.href}, waiting for Accept...`);
  },
);

setTimeout(() => {
  console.error("✖ timed out waiting for Accept (30s)");
  server.close();
  process.exit(1);
}, 30_000);
