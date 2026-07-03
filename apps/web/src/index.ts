import { federation as fedifyMiddleware } from "@fedify/hono";
import { serve } from "@hono/node-server";
import { loadConfig } from "@lifepress/core/config";
import { createDb, followers, users } from "@lifepress/db";
import { runMigrations } from "@lifepress/db/migrate";
import { createLifepressFederation, type FedContextData } from "@lifepress/federation";
import { count, eq } from "drizzle-orm";
import { type Context, Hono } from "hono";
import postgres from "postgres";
import { createAuth } from "./auth.ts";
import { configureLogging } from "./logging.ts";
import { profilePage } from "./pages.ts";

const config = loadConfig();
await configureLogging(config.LOG_LEVEL === "debug" ? "debug" : "info");
await runMigrations(config.DATABASE_URL);
const { db } = createDb(config.DATABASE_URL);
const sql = postgres(config.DATABASE_URL, { onnotice: () => {} });
const fed = createLifepressFederation({ db, sql, config });
const auth = createAuth(db, config);

const app = new Hono();

// Federation first: claims AP/WebFinger requests, falls through for HTML.
app.use(fedifyMiddleware<FedContextData, Context>(fed, () => null));

app.get("/healthz", (c) => c.json({ ok: true }));

app.on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw));

app.get("/:handle{@[a-zA-Z0-9_.-]+}", async (c) => {
  const username = c.req.param("handle")?.slice(1);
  if (!username) return c.notFound();
  const [user] = await db.select().from(users).where(eq(users.username, username)).limit(1);
  if (!user) return c.notFound();
  const [fc] = await db
    .select({ value: count() })
    .from(followers)
    .where(eq(followers.userId, user.id));
  return c.html(
    profilePage({
      username: user.username,
      name: user.name,
      bio: user.bio,
      host: config.publicHost,
      followerCount: fc?.value ?? 0,
    }),
  );
});

app.get("/", async (c) => {
  if (config.SINGLE_USER) {
    const [owner] = await db.select().from(users).where(eq(users.isOwner, true)).limit(1);
    if (owner) return c.redirect(`/@${owner.username}`);
  }
  return c.html("<h1>LifePress</h1><p>Your activity stream across the internet.</p>");
});

serve({ fetch: app.fetch, port: config.PORT }, (info) => {
  console.log(`[web] listening on :${info.port} (${config.PUBLIC_URL})`);
});
