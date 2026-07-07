import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { relative } from "node:path";
import { federation as fedifyMiddleware } from "@fedify/hono";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { registerBuiltinConnectors } from "@lifepress/connectors";
import { createQueue, createTokenBroker } from "@lifepress/core";
import { loadConfig } from "@lifepress/core/config";
import { createDb, followers, users } from "@lifepress/db";
import { runMigrations } from "@lifepress/db/migrate";
import { createLifepressFederation, type FedContextData } from "@lifepress/federation";
import { count, eq } from "drizzle-orm";
import { type Context, Hono } from "hono";
import { cors } from "hono/cors";
import postgres from "postgres";
import { createApi } from "./api/index.ts";
import { createAuth } from "./auth.ts";
import { createConnectRoutes } from "./connect.ts";
import { siteRss } from "./feed.ts";
import { configureLogging } from "./logging.ts";
import { createLocalStorage } from "./media.ts";
import { itemPage, type ProfileData, profilePage, type TimelineItem } from "./pages.ts";
import { getTheme } from "./themes/index.ts";
import {
  getFeaturedItems,
  getItemByPublicId,
  getPinnedItem,
  getTimeline,
  parseFeatured,
  parseGrouping,
} from "./timeline.ts";

const config = loadConfig();
await configureLogging(config.LOG_LEVEL === "debug" ? "debug" : "info");
await runMigrations(config.DATABASE_URL);
registerBuiltinConnectors();
const { db } = createDb(config.DATABASE_URL);
const sql = postgres(config.DATABASE_URL, { onnotice: () => {} });
const queue = createQueue(config.DATABASE_URL);
const fed = createLifepressFederation({ db, sql, config, jobQueue: queue });
const auth = createAuth(db, config);
const broker = createTokenBroker(config);
await queue.start();
const MEDIA_DIR = new URL("../../../media-uploads", import.meta.url).pathname;
const storage = createLocalStorage(MEDIA_DIR);

const app = new Hono();

// Federation first: claims AP/WebFinger requests, falls through for HTML.
app.use(fedifyMiddleware<FedContextData, Context>(fed, () => null));

app.get("/healthz", (c) => c.json({ ok: true }));

// CORS for the native app shell (bundled SPA at capacitor://localhost) and
// local dev builds. Bearer-token auth, so no credentialed CORS needed.
app.use(
  "/api/*",
  cors({
    origin: ["capacitor://localhost", "http://localhost", "http://localhost:5173"],
    allowHeaders: ["Content-Type", "Authorization"],
    exposeHeaders: ["set-auth-token"],
    allowMethods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  }),
);

app.on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw));

// Dashboard API + OAuth connect flows
app.route("/api/v1", createApi(db, auth, config, broker, queue, storage, fed));
app.route("/", createConnectRoutes(db, auth, config, broker));

// Uploaded media (local driver); root must be cwd-relative for serveStatic
app.use(
  "/media/*",
  serveStatic({
    root: relative(process.cwd(), MEDIA_DIR) || ".",
    rewriteRequestPath: (p) => p.replace(/^\/media/, ""),
  }),
);

// Dashboard SPA (vite build output; run `pnpm --filter @lifepress/web build:app`)
const DIST_APP = new URL("../dist-app", import.meta.url).pathname;
if (existsSync(DIST_APP)) {
  app.use(
    "/app/*",
    serveStatic({ root: "./dist-app", rewriteRequestPath: (p) => p.replace(/^\/app/, "") }),
  );
  const indexHtml = await readFile(`${DIST_APP}/index.html`, "utf8");
  app.get("/app", (c) => c.html(indexHtml));
  app.get("/app/*", (c) => c.html(indexHtml));
} else {
  app.get("/app/*", (c) =>
    c.text("Dashboard not built. Run: pnpm --filter @lifepress/web build:app", 503),
  );
}

// --- Custom (vanity) domains: a user points their own domain here and it
// serves their public profile HTML. ActivityPub identity stays on the apex
// (canonical + rel-me links point back), so federation never forks.
app.use(async (c, next) => {
  const host = c.req.header("host")?.split(":")[0];
  if (!host || host === config.publicHost || host.endsWith(`.${config.publicHost}`)) {
    return next();
  }
  const [user] = await db.select().from(users).where(eq(users.domain, host)).limit(1);
  if (!user) return next();

  const profile = await loadProfile(user.username);
  if (!profile) return next();
  profile.canonicalUrl = `${config.PUBLIC_URL}/@${user.username}`;
  const path = new URL(c.req.url).pathname;

  if (path === "/" || path === "") {
    const before = c.req.query("before");
    const { items, nextCursor } = await getTimeline(db, user.id, { before });
    const { group, pinned, featuredItems } = await timelinePresentation(profile, user.id, {
      filtered: false,
      before,
    });
    c.header("Cache-Control", "public, max-age=60");
    return c.html(profilePage(profile, items, { nextCursor, group, pinned, featuredItems }));
  }
  const itemMatch = path.match(/^\/items\/([^/]+)$/);
  if (itemMatch?.[1]) {
    const item = await getItemByPublicId(db, user.id, itemMatch[1]);
    if (!item) return c.notFound();
    c.header("Cache-Control", "public, max-age=300");
    const syndications = (item.syndications ?? []) as Array<{ service: string; url: string }>;
    return c.html(itemPage(profile, item, syndications));
  }
  if (path === "/feed.xml") {
    const { items } = await getTimeline(db, user.id, {});
    c.header("Content-Type", "application/rss+xml; charset=utf-8");
    c.header("Cache-Control", "public, max-age=300");
    return c.body(siteRss(profile, items, `https://${host}`));
  }
  // Dashboard/API/AP/anything else lives on the apex — send them there
  return c.redirect(`${config.PUBLIC_URL}${path}`);
});

// --- Subdomain profiles (multi-user mode): username.<host> serves the
// user's timeline HTML. ActivityPub identity stays on the apex domain —
// subdomains are vanity URLs, so federation ids never depend on them.
app.use(async (c, next) => {
  if (config.SINGLE_USER) return next();
  const host = c.req.header("host");
  if (!host || host === config.publicHost || !host.endsWith(`.${config.publicHost}`)) {
    return next();
  }
  const sub = host.slice(0, -(config.publicHost.length + 1));
  if (!/^[a-z0-9_.-]+$/i.test(sub) || sub === "www") return next();
  const path = new URL(c.req.url).pathname;
  if (path === "/" || path === "") {
    const userId = await userIdFor(sub);
    if (!userId) return next();
    const profile = await loadProfile(sub);
    if (!profile) return next();
    const { items, nextCursor } = await getTimeline(db, userId, {});
    const { group, pinned, featuredItems } = await timelinePresentation(profile, userId, {
      filtered: false,
      before: undefined,
    });
    return c.html(profilePage(profile, items, { nextCursor, group, pinned, featuredItems }));
  }
  // anything else on a subdomain goes to the canonical apex URL
  return c.redirect(`${config.PUBLIC_URL}${path}`);
});

const HANDLE = "@[a-zA-Z0-9_.-]+";

async function loadProfile(username: string): Promise<ProfileData | null> {
  const [user] = await db.select().from(users).where(eq(users.username, username)).limit(1);
  if (!user) return null;
  const [fc] = await db
    .select({ value: count() })
    .from(followers)
    .where(eq(followers.userId, user.id));
  return {
    username: user.username,
    name: user.name,
    bio: user.bio,
    host: config.publicHost,
    followerCount: fc?.value ?? 0,
    themeCss: getTheme(user.settings).css,
    grouping: parseGrouping(user.settings),
    featured: parseFeatured(user.settings),
  };
}

/** Compute the grouping flag + pinned hero for a profile timeline render.
 * Grouping applies to the unfiltered stream; the pin shows on page 1 only. */
async function timelinePresentation(
  profile: ProfileData,
  userId: string,
  opts: { filtered: boolean; before: string | undefined },
): Promise<{ group: boolean; pinned: TimelineItem | null; featuredItems: TimelineItem[] }> {
  const group = profile.grouping && !opts.filtered;
  // Pin + shelf only on the unfiltered first page.
  if (opts.filtered || opts.before) return { group, pinned: null, featuredItems: [] };
  const f = profile.featured;
  if (f.mode === "shelf") {
    return { group, pinned: null, featuredItems: await getFeaturedItems(db, userId, f) };
  }
  return { group, pinned: await getPinnedItem(db, userId, f), featuredItems: [] };
}

async function userIdFor(username: string): Promise<string | null> {
  const [user] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.username, username))
    .limit(1);
  return user?.id ?? null;
}

function usernameFrom(c: Context): string | null {
  return c.req.param("handle")?.slice(1) ?? null;
}

async function renderTimeline(c: Context, filter: { service?: string; tag?: string } = {}) {
  const username = usernameFrom(c);
  if (!username) return c.notFound();
  const profile = await loadProfile(username);
  const userId = await userIdFor(username);
  if (!profile || !userId) return c.notFound();
  const before = c.req.query("before");
  const { items, nextCursor } = await getTimeline(db, userId, { before, ...filter });
  const filtered = Boolean(filter.service || filter.tag);
  const { group, pinned, featuredItems } = await timelinePresentation(profile, userId, {
    filtered,
    before,
  });
  c.header("Cache-Control", "public, max-age=60");
  return c.html(
    profilePage(profile, items, {
      nextCursor,
      group,
      pinned,
      featuredItems,
      ...(filter.service ? { filterService: filter.service } : {}),
      ...(filter.tag ? { filterService: `#${filter.tag}` } : {}),
    }),
  );
}

app.get(`/:handle{${HANDLE}}`, (c) => renderTimeline(c));

app.get(`/:handle{${HANDLE}}/service/:service`, (c) =>
  renderTimeline(c, { service: c.req.param("service") }),
);

app.get(`/:handle{${HANDLE}}/tag/:tag`, (c) => renderTimeline(c, { tag: c.req.param("tag") }));

app.get(`/:handle{${HANDLE}}/feed.xml`, async (c) => {
  const username = usernameFrom(c);
  if (!username) return c.notFound();
  const profile = await loadProfile(username);
  const userId = await userIdFor(username);
  if (!profile || !userId) return c.notFound();
  const { items } = await getTimeline(db, userId, {});
  c.header("Cache-Control", "public, max-age=300");
  c.header("Content-Type", "application/rss+xml; charset=utf-8");
  return c.body(siteRss(profile, items, config.PUBLIC_URL));
});

app.get(`/:handle{${HANDLE}}/items/:publicId`, async (c) => {
  const username = usernameFrom(c);
  if (!username) return c.notFound();
  const profile = await loadProfile(username);
  const userId = await userIdFor(username);
  if (!profile || !userId) return c.notFound();
  const item = await getItemByPublicId(db, userId, c.req.param("publicId"));
  if (!item) return c.notFound();
  c.header("Cache-Control", "public, max-age=300");
  const syndications = (item.syndications ?? []) as Array<{ service: string; url: string }>;
  return c.html(itemPage(profile, item, syndications));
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
