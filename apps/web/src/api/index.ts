/**
 * Dashboard JSON API. Session-guarded; typed end-to-end via hono/client.
 */
import type { Federation } from "@fedify/fedify";
import { zValidator } from "@hono/zod-validator";
import {
  buildOpml,
  listConnectors,
  mergeValidatedConfig,
  parseOpmlFeeds,
} from "@lifepress/connectors";
import type { Config, JobQueue, TokenBroker } from "@lifepress/core";
import {
  createSafeFetch,
  decryptSecretToString,
  encryptSecret,
  getEntitlements,
  matchesTitleFilter,
} from "@lifepress/core";
import {
  connections,
  type Database,
  following,
  inboxItems,
  items,
  media,
  notifications,
  pushDevices,
  users,
} from "@lifepress/db";
import { type FedContextData, resolveActor } from "@lifepress/federation";
import { and, count, desc, eq, gt, inArray, isNull, lt, or, type SQL, sql } from "drizzle-orm";
import { Hono } from "hono";
import { z } from "zod";
import type { Auth } from "../auth.ts";
import { type MediaStorage, processImage } from "../media.ts";
import { createPost } from "../posts.ts";
import { listThemes, THEMES } from "../themes/index.ts";
import { listItemServices } from "../timeline.ts";

const FEED_TYPES = /(rss|atom|xml|json\+?feed|feed\+json)/i;

/** bare domain (optionally with a path), no scheme: "mitchmckenna.com", "example.org/blog" */
const BARE_DOMAIN = /^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}(\/\S*)?$/i;

/** Conventional feed locations, tried when a site advertises nothing */
const COMMON_FEED_PATHS = [
  "/feed",
  "/rss",
  "/feed.xml",
  "/rss.xml",
  "/atom.xml",
  "/index.xml",
  "/feed.json",
];

type DiscoveredSource =
  | { kind: "feed"; url: string; title: string | null }
  | { kind: "ap"; actorUrl: string };

/**
 * Site discovery for the follow box: given a URL (scheme optional), find the
 * best follow target. Order: the URL itself is a feed → its HTML advertises
 * an ActivityPub actor (WordPress-AP, Ghost) → advertises a feed
 * (<link rel=alternate>) → conventional feed paths. SSRF-guarded throughout.
 */
async function discoverSource(config: Config, query: string): Promise<DiscoveredSource | null> {
  let url = query.trim();
  if (!/^https?:\/\//i.test(url)) {
    if (url.includes("@") || !BARE_DOMAIN.test(url)) return null;
    url = `https://${url}`;
  }
  const safeFetch = createSafeFetch({ allowPrivate: config.PUBLIC_URL.startsWith("http://") });
  const probe = async (target: string): Promise<{ feed: boolean; body: string } | null> => {
    try {
      const res = await safeFetch(target, {
        headers: { accept: "application/rss+xml, application/atom+xml, text/xml, text/html, */*" },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) return null;
      const type = res.headers.get("content-type") ?? "";
      const body = (await res.text()).slice(0, 8192);
      const looksXmlFeed = /<(rss|feed|rdf:RDF)[\s>]/i.test(body);
      const looksJsonFeed = body.includes("https://jsonfeed.org/version/");
      return { feed: FEED_TYPES.test(type) || looksXmlFeed || looksJsonFeed, body };
    } catch {
      return null;
    }
  };
  const feedTitle = (body: string): string | null =>
    body.match(/<title[^>]*>\s*(?:<!\[CDATA\[)?([^<\]]+)/i)?.[1]?.trim() ?? null;

  const first = await probe(url);
  if (first?.feed) return { kind: "feed", url, title: feedTitle(first.body) };

  if (first) {
    // ActivityPub autodiscovery: prefer the fediverse actor when a site has one
    const ap =
      first.body.match(
        /<link[^>]+type=["']application\/activity\+json["'][^>]+href=["']([^"']+)["']/i,
      )?.[1] ??
      first.body.match(
        /<link[^>]+href=["']([^"']+)["'][^>]+type=["']application\/activity\+json["']/i,
      )?.[1];
    if (ap) return { kind: "ap", actorUrl: new URL(ap, url).href };

    // Feed autodiscovery via <link rel=alternate>
    const alt =
      first.body.match(
        /<link[^>]+rel=["']alternate["'][^>]+type=["'][^"']*(?:rss|atom|json)[^"']*["'][^>]+href=["']([^"']+)["']/i,
      )?.[1] ??
      first.body.match(
        /<link[^>]+href=["']([^"']+)["'][^>]+type=["'][^"']*(?:rss|atom)[^"']*["'][^>]*rel=["']alternate["']/i,
      )?.[1];
    if (alt) {
      const resolved = new URL(alt, url).href;
      const second = await probe(resolved);
      if (second?.feed) return { kind: "feed", url: resolved, title: feedTitle(second.body) };
    }
  }

  // Last resort: conventional feed paths, probed concurrently, first hit in order wins
  const base = new URL(url);
  const candidates = COMMON_FEED_PATHS.map((p) => new URL(p, base).href);
  const results = await Promise.all(candidates.map(probe));
  for (let i = 0; i < candidates.length; i++) {
    const r = results[i];
    const candidate = candidates[i];
    if (r?.feed && candidate) return { kind: "feed", url: candidate, title: feedTitle(r.body) };
  }
  return null;
}

const SOCIAL_SERVICES = new Set(["mastodon", "bluesky"]);
const READER_SERVICES = new Set(["rss", "mastodon", "bluesky"]);

/**
 * Resolve the enabled ingest flows for a connection write. Social connectors
 * accept a flows[] (checkboxes: timeline + reader); rss/others use a single
 * destination. The poll job derives the per-flow feed, so `feed` is never
 * stored in config. Returns canonical flows or a user-facing error.
 */
/**
 * Normalize connections.config.filters.title_regex in place: trim, drop when
 * blank, reject what the ingest worker could not compile. Returns an error
 * message, or null when the config is fine.
 */
function normalizeTitleFilter(config: Record<string, unknown>): string | null {
  const filters = config.filters as Record<string, unknown> | undefined;
  if (!filters || !("title_regex" in filters)) return null;
  const pattern = String(filters.title_regex ?? "").trim();
  if (!pattern) {
    delete filters.title_regex;
    return null;
  }
  if (pattern.length > 200) return "filter pattern too long";
  try {
    new RegExp(pattern, "i");
  } catch {
    return "invalid filter pattern";
  }
  filters.title_regex = pattern;
  return null;
}

function resolveFlows(input: {
  service: string;
  flows?: ("timeline" | "reader")[] | undefined;
  destination?: "timeline" | "reader" | undefined;
  hasTokenAfter: boolean;
}): { flows: string[] } | { error: string } {
  const { service } = input;
  const social = SOCIAL_SERVICES.has(service);
  const flows =
    social && input.flows ? Array.from(new Set(input.flows)) : [input.destination ?? "timeline"];
  if (flows.length === 0) return { error: "pick at least one: timeline or reader" };
  if (flows.includes("reader") && !READER_SERVICES.has(service)) {
    return { error: "reader mode supports: rss, mastodon, bluesky" };
  }
  if (social && flows.includes("reader") && !input.hasTokenAfter) {
    return {
      error:
        service === "mastodon"
          ? "reading your Mastodon home timeline needs an access token (read scope)"
          : "reading your Bluesky feed needs an app password",
    };
  }
  return { flows };
}

interface ApiEnv {
  Variables: {
    userId: string;
  };
}

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

export function createApi(
  db: Database,
  auth: Auth,
  config: Config,
  broker: TokenBroker,
  queue: JobQueue,
  storage: MediaStorage,
  fed: Federation<FedContextData>,
) {
  const api = new Hono<ApiEnv>()
    // --- session guard (everything below requires a logged-in user) ---
    .use(async (c, next) => {
      const session = await auth.api.getSession({ headers: c.req.raw.headers });
      if (!session) return c.json({ error: "unauthorized" }, 401);
      c.set("userId", session.user.id);
      await next();
    })

    .get("/me", async (c) => {
      const [user] = await db
        .select({
          id: users.id,
          username: users.username,
          name: users.name,
          email: users.email,
          domain: users.domain,
          isOwner: users.isOwner,
          settings: users.settings,
        })
        .from(users)
        .where(eq(users.id, c.get("userId")))
        .limit(1);
      const services = await listItemServices(db, c.get("userId"));
      return c.json({
        user: user ?? null,
        themes: listThemes(),
        publicHost: config.publicHost,
        services,
      });
    })

    .patch(
      "/me",
      zValidator(
        "json",
        z.object({
          theme: z.string().optional(),
          name: z.string().max(120).optional(),
          bio: z.string().max(1000).optional(),
          /** Custom vanity domain; "" clears it */
          domain: z.string().max(253).optional(),
          /** Burst-grouping toggle */
          grouping: z.boolean().optional(),
          /** Featured source → pinned-latest hero or Featured shelf */
          featured: z
            .object({
              kind: z.enum(["none", "native", "type", "service"]),
              value: z.string().max(40).optional(),
              mode: z.enum(["pin", "shelf"]),
              freshDays: z.number().int().positive().nullable(),
            })
            .optional(),
        }),
      ),
      async (c) => {
        const body = c.req.valid("json");
        if (body.theme && !THEMES[body.theme]) return c.json({ error: "unknown theme" }, 400);

        let domainUpdate: { domain: string | null } | Record<string, never> = {};
        if (body.domain !== undefined) {
          const raw = body.domain.trim().toLowerCase();
          if (raw === "") {
            domainUpdate = { domain: null };
          } else {
            const [meRow] = await db
              .select({ settings: users.settings })
              .from(users)
              .where(eq(users.id, c.get("userId")))
              .limit(1);
            if (!getEntitlements(meRow?.settings).customDomain) {
              return c.json({ error: "custom domains are a premium feature" }, 403);
            }
            const clean = raw.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
            if (!/^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}$/.test(clean)) {
              return c.json({ error: "that doesn't look like a domain" }, 400);
            }
            if (clean === config.publicHost || clean.endsWith(`.${config.publicHost}`)) {
              return c.json({ error: `use a domain other than ${config.publicHost}` }, 400);
            }
            const [taken] = await db
              .select({ id: users.id })
              .from(users)
              .where(and(eq(users.domain, clean), sql`${users.id} <> ${c.get("userId")}`))
              .limit(1);
            if (taken) return c.json({ error: "that domain is already in use" }, 409);
            domainUpdate = { domain: clean };
          }
        }

        const [me] = await db
          .select({ settings: users.settings })
          .from(users)
          .where(eq(users.id, c.get("userId")))
          .limit(1);
        const settingsPatch: Record<string, unknown> = {};
        if (body.theme) settingsPatch.theme = body.theme;
        if (body.grouping !== undefined) settingsPatch.grouping = body.grouping;
        if (body.featured !== undefined) settingsPatch.featured = body.featured;
        await db
          .update(users)
          .set({
            ...(body.name !== undefined ? { name: body.name } : {}),
            ...(body.bio !== undefined ? { bio: body.bio } : {}),
            ...domainUpdate,
            ...(Object.keys(settingsPatch).length
              ? {
                  settings: {
                    ...((me?.settings ?? {}) as Record<string, unknown>),
                    ...settingsPatch,
                  },
                }
              : {}),
            updatedAt: new Date(),
          })
          .where(eq(users.id, c.get("userId")));
        return c.json({ ok: true });
      },
    )

    // --- services available for "add connection" ---
    .get("/services", (c) => {
      return c.json({
        services: listConnectors().map((conn) => ({
          service: conn.service,
          displayName: conn.displayName,
          auth: conn.auth,
          // oauth services are connectable only when app credentials are configured
          connectable: conn.auth !== "oauth2" || broker.has(conn.service),
          setup: conn.setup ?? { fields: [] },
        })),
      });
    })

    // --- connections CRUD ---
    .get("/connections", async (c) => {
      const rows = await db
        .select({
          id: connections.id,
          service: connections.service,
          displayName: connections.displayName,
          config: connections.config,
          destination: connections.destination,
          flows: connections.flows,
          hasCredential: sql<boolean>`${connections.accessTokenEnc} IS NOT NULL`,
          status: connections.status,
          pollIntervalS: connections.pollIntervalS,
          nextPollAt: connections.nextPollAt,
          lastPolledAt: connections.lastPolledAt,
          lastSuccessAt: connections.lastSuccessAt,
          errorCount: connections.errorCount,
          lastError: connections.lastError,
          createdAt: connections.createdAt,
        })
        .from(connections)
        .where(eq(connections.userId, c.get("userId")))
        .orderBy(desc(connections.createdAt));
      return c.json({
        connections: rows.map((row) => ({
          ...row,
          canPublish:
            row.hasCredential && !!listConnectors().find((x) => x.service === row.service)?.publish,
        })),
      });
    })

    .post(
      "/connections",
      zValidator(
        "json",
        z.object({
          service: z.string().min(1),
          displayName: z.string().min(1).max(120).optional(),
          config: z.record(z.string(), z.unknown()).default({}),
          /** Personal access token / app password (enables crossposting) */
          accessToken: z.string().max(500).optional(),
          /** 'timeline' (public, default) | 'reader' (private inbox) — rss/single-mode */
          destination: z.enum(["timeline", "reader"]).default("timeline"),
          /** Social connectors: enabled flows (checkboxes). Supersedes destination. */
          flows: z.array(z.enum(["timeline", "reader"])).optional(),
        }),
      ),
      async (c) => {
        const body = c.req.valid("json");
        const connector = listConnectors().find((x) => x.service === body.service);
        if (!connector) return c.json({ error: `unknown service "${body.service}"` }, 400);
        if (connector.auth === "oauth2") {
          return c.json({ error: "oauth services connect via /auth/connect/:service" }, 400);
        }
        const resolved = resolveFlows({
          service: body.service,
          flows: body.flows,
          destination: body.destination,
          hasTokenAfter: !!body.accessToken,
        });
        if ("error" in resolved) return c.json({ error: resolved.error }, 400);

        const addFilterError = normalizeTitleFilter(body.config);
        if (addFilterError) return c.json({ error: addFilterError }, 400);

        const [me] = await db
          .select({ settings: users.settings })
          .from(users)
          .where(eq(users.id, c.get("userId")))
          .limit(1);
        const entitlements = getEntitlements(me?.settings);
        const [existing] = await db
          .select({ value: count() })
          .from(connections)
          .where(eq(connections.userId, c.get("userId")));
        if ((existing?.value ?? 0) >= entitlements.maxConnections) {
          return c.json(
            {
              error: `connection limit reached (${entitlements.maxConnections}) — upgrade your plan`,
            },
            403,
          );
        }
        // Poll job derives per-flow feed; never persist `feed` in config
        const { feed: _drop, ...cfg } = body.config as Record<string, unknown>;
        const parsed = connector.configSchema.safeParse(cfg);
        if (!parsed.success) {
          return c.json({ error: "invalid config", issues: parsed.error.issues }, 400);
        }
        const [created] = await db
          .insert(connections)
          .values({
            userId: c.get("userId"),
            service: body.service,
            displayName: body.displayName ?? connector.displayName,
            config: mergeValidatedConfig(cfg, parsed.data as Record<string, unknown>),
            accessTokenEnc: body.accessToken
              ? encryptSecret(body.accessToken, config.LIFEPRESS_SECRET)
              : null,
            flows: resolved.flows,
            destination: resolved.flows.length === 1 ? resolved.flows[0] : "timeline",
            status: "active",
            nextPollAt: new Date(),
          })
          .returning({ id: connections.id });
        return c.json({ id: created?.id }, 201);
      },
    )

    .patch(
      "/connections/:id",
      zValidator(
        "json",
        z.object({
          // status action (pause/resume/poll-now) OR an edit (config/token/label/destination)
          action: z.enum(["pause", "resume", "poll-now"]).optional(),
          displayName: z.string().min(1).max(120).optional(),
          config: z.record(z.string(), z.unknown()).optional(),
          /** New/updated token; empty string clears it */
          accessToken: z.string().max(500).optional(),
          /** Switch what this connection does (rss/single): 'timeline' | 'reader' */
          destination: z.enum(["timeline", "reader"]).optional(),
          /** Social connectors: enabled flows (checkboxes). Supersedes destination. */
          flows: z.array(z.enum(["timeline", "reader"])).optional(),
          /** Per-feed opt-in: notify when this connection ingests a new item */
          notifyOnNew: z.boolean().optional(),
        }),
      ),
      async (c) => {
        const body = c.req.valid("json");
        const where = and(
          eq(connections.id, c.req.param("id")),
          eq(connections.userId, c.get("userId")),
        );
        const [row] = await db.select().from(connections).where(where).limit(1);
        if (!row) return c.json({ error: "not found" }, 404);

        const service = row.service;
        const patch: Record<string, unknown> = { updatedAt: new Date() };

        if (body.action === "pause") patch.status = "paused";
        else if (body.action === "resume") {
          patch.status = "active";
          patch.errorCount = 0;
          patch.lastError = null;
        } else if (body.action === "poll-now") {
          patch.nextPollAt = new Date();
          patch.status = "active";
        }
        if (body.displayName !== undefined) patch.displayName = body.displayName;
        if (body.notifyOnNew !== undefined) patch.notifyOnNew = body.notifyOnNew;

        // Merge config edits (feed is derived per-flow by the poll job, never stored)
        let nextConfig = { ...(row.config as Record<string, unknown>) };
        if (body.config !== undefined) {
          nextConfig = { ...nextConfig, ...body.config };
          // filters is edited a key at a time (e.g. just title_regex) — merge, don't replace
          const prevFilters = (row.config as Record<string, unknown>).filters;
          if (body.config.filters && prevFilters) {
            nextConfig.filters = {
              ...(prevFilters as Record<string, unknown>),
              ...(body.config.filters as Record<string, unknown>),
            };
          }
        }
        delete nextConfig.feed;

        const filterError = normalizeTitleFilter(nextConfig);
        if (filterError) return c.json({ error: filterError }, 400);

        // Flow change: recompute enabled flows + reset cursors (endpoints change)
        const wantFlows = body.flows !== undefined || body.destination !== undefined;
        if (wantFlows) {
          const willHaveToken =
            body.accessToken !== undefined ? body.accessToken !== "" : row.accessTokenEnc != null;
          const resolved = resolveFlows({
            service,
            flows: body.flows,
            destination: body.destination,
            hasTokenAfter: willHaveToken,
          });
          if ("error" in resolved) return c.json({ error: resolved.error }, 400);
          const current = Array.isArray(row.flows) ? [...row.flows].sort() : [row.destination];
          const changed = JSON.stringify(current) !== JSON.stringify([...resolved.flows].sort());
          patch.flows = resolved.flows;
          patch.destination = resolved.flows.length === 1 ? resolved.flows[0] : "timeline";
          if (changed) {
            patch.cursor = null;
            patch.flowCursors = null;
            patch.nextPollAt = new Date();
          }
        }

        if (body.config !== undefined || wantFlows) {
          const connector = listConnectors().find((x) => x.service === service);
          const parsed = connector?.configSchema.safeParse(nextConfig);
          if (parsed && !parsed.success) {
            return c.json({ error: "invalid config", issues: parsed.error.issues }, 400);
          }
          patch.config = mergeValidatedConfig(
            nextConfig,
            parsed?.data as Record<string, unknown> | undefined,
          );
        }
        if (body.accessToken !== undefined) {
          patch.accessTokenEnc = body.accessToken
            ? encryptSecret(body.accessToken, config.LIFEPRESS_SECRET)
            : null;
          // a token change is a re-auth: clear error state
          patch.status = "active";
          patch.errorCount = 0;
          patch.lastError = null;
        }
        await db.update(connections).set(patch).where(where);
        return c.json({ ok: true });
      },
    )

    // "What would this filter keep?" — runs the ingest predicate over items we
    // already stored, so the preview can never disagree with what ingest does.
    .get(
      "/connections/:id/filter-preview",
      zValidator("query", z.object({ pattern: z.string().max(200) })),
      async (c) => {
        const userId = c.get("userId");
        const pattern = c.req.valid("query").pattern.trim();
        const [row] = await db
          .select({ id: connections.id })
          .from(connections)
          .where(and(eq(connections.id, c.req.param("id")), eq(connections.userId, userId)))
          .limit(1);
        if (!row) return c.json({ error: "not found" }, 404);
        if (pattern) {
          try {
            new RegExp(pattern, "i");
          } catch {
            return c.json({ error: "invalid filter pattern" }, 400);
          }
        }

        // A connection's items land in the reader inbox or the public timeline
        // depending on its flow; sample both rather than re-deriving the flow.
        const SAMPLE = 50;
        const [inbox, timeline] = await Promise.all([
          db
            .select({ title: inboxItems.title, publishedAt: inboxItems.publishedAt })
            .from(inboxItems)
            .where(
              and(
                eq(inboxItems.userId, userId),
                eq(inboxItems.connectionId, row.id),
                isNull(inboxItems.deletedAt),
              ),
            )
            .orderBy(desc(inboxItems.publishedAt))
            .limit(SAMPLE),
          db
            .select({ title: items.title, publishedAt: items.publishedAt })
            .from(items)
            .where(and(eq(items.userId, userId), eq(items.connectionId, row.id)))
            .orderBy(desc(items.publishedAt))
            .limit(SAMPLE),
        ]);

        const sample = [...inbox, ...timeline]
          .sort((x, y) => y.publishedAt.getTime() - x.publishedAt.getTime())
          .slice(0, SAMPLE)
          .map((r) => ({
            title: r.title,
            matched: !pattern || matchesTitleFilter(pattern, r.title),
          }));
        return c.json({
          total: sample.length,
          matched: sample.filter((x) => x.matched).length,
          items: sample,
        });
      },
    )

    .delete("/connections/:id", async (c) => {
      const deleted = await db
        .delete(connections)
        .where(and(eq(connections.id, c.req.param("id")), eq(connections.userId, c.get("userId"))))
        .returning({ id: connections.id });
      if (deleted.length === 0) return c.json({ error: "not found" }, 404);
      return c.json({ ok: true });
    })

    // Bulk notify toggle: flip notifyOnNew across every reader connection
    .post(
      "/connections/notify-all",
      zValidator("json", z.object({ enabled: z.boolean() })),
      async (c) => {
        const updated = await db
          .update(connections)
          .set({ notifyOnNew: c.req.valid("json").enabled, updatedAt: new Date() })
          .where(
            and(eq(connections.userId, c.get("userId")), eq(connections.destination, "reader")),
          )
          .returning({ id: connections.id });
        return c.json({ ok: true, updated: updated.length });
      },
    )

    // --- OPML import: bulk-add RSS feeds exported from another reader ---
    .post(
      "/connections/import-opml",
      zValidator(
        "json",
        z.object({
          /** Raw OPML file contents */
          opml: z.string().min(1).max(5_000_000),
          /** Where imported feeds land — 'reader' (private inbox) by default */
          destination: z.enum(["timeline", "reader"]).default("reader"),
        }),
      ),
      async (c) => {
        const { opml, destination } = c.req.valid("json");
        let feeds: ReturnType<typeof parseOpmlFeeds>;
        try {
          feeds = parseOpmlFeeds(opml);
        } catch {
          return c.json({ error: "could not parse that OPML file" }, 400);
        }
        if (feeds.length === 0) return c.json({ error: "no feeds found in that file" }, 400);

        const userId = c.get("userId");
        const [me] = await db
          .select({ settings: users.settings })
          .from(users)
          .where(eq(users.id, userId))
          .limit(1);
        const entitlements = getEntitlements(me?.settings);

        // Dedup against feeds this user already has (any destination)
        const existing = await db
          .select({ config: connections.config })
          .from(connections)
          .where(and(eq(connections.userId, userId), eq(connections.service, "rss")));
        const haveUrls = new Set(
          existing
            .map((r) => String((r.config as Record<string, unknown>).feed_url ?? ""))
            .filter(Boolean),
        );
        const [countRow] = await db
          .select({ value: count() })
          .from(connections)
          .where(eq(connections.userId, userId));
        let budget = entitlements.maxConnections - (countRow?.value ?? 0);

        let skipped = 0;
        let limited = 0;
        const rows: (typeof connections.$inferInsert)[] = [];
        for (const feed of feeds) {
          if (haveUrls.has(feed.xmlUrl)) {
            skipped++;
            continue;
          }
          if (budget <= 0) {
            limited++;
            continue;
          }
          haveUrls.add(feed.xmlUrl);
          budget--;
          rows.push({
            userId,
            service: "rss",
            displayName: feed.title ?? new URL(feed.xmlUrl).hostname.replace(/^(www|feeds?)\./, ""),
            config: { feed_url: feed.xmlUrl },
            destination,
            flows: [destination],
            status: "active",
            nextPollAt: new Date(),
          });
        }
        if (rows.length > 0) await db.insert(connections).values(rows);
        return c.json({
          imported: rows.length,
          skipped,
          limited,
          total: feeds.length,
          limitReached: limited > 0,
        });
      },
    )

    // --- OPML export: hand your RSS feeds back out (no lock-in) ---
    .get("/connections/export-opml", async (c) => {
      const rows = await db
        .select({
          displayName: connections.displayName,
          config: connections.config,
          destination: connections.destination,
        })
        .from(connections)
        .where(and(eq(connections.userId, c.get("userId")), eq(connections.service, "rss")))
        .orderBy(desc(connections.createdAt));
      const feeds = rows.flatMap((r) => {
        const feedUrl = String((r.config as Record<string, unknown>).feed_url ?? "");
        if (!feedUrl) return [];
        return [
          {
            title: r.displayName ?? null,
            xmlUrl: feedUrl,
            htmlUrl: null,
            category: r.destination === "reader" ? "Reader" : "Timeline",
          },
        ];
      });
      const xml = buildOpml(feeds, {
        title: "LifePress subscriptions",
        dateCreated: new Date(),
      });
      return c.body(xml, 200, {
        "content-type": "text/x-opml; charset=utf-8",
        "content-disposition": 'attachment; filename="lifepress-subscriptions.opml"',
      });
    })

    // --- items moderation ---
    .get("/items", async (c) => {
      const rows = await db
        .select({
          id: items.id,
          publicId: items.publicId,
          service: items.service,
          verb: items.verb,
          title: items.title,
          url: items.url,
          visibility: items.visibility,
          publishedAt: items.publishedAt,
          federatedAt: items.federatedAt,
          deletedAt: items.deletedAt,
        })
        .from(items)
        .where(eq(items.userId, c.get("userId")))
        .orderBy(desc(items.publishedAt), desc(items.id))
        .limit(50);
      return c.json({ items: rows });
    })

    .patch(
      "/items/:id",
      zValidator("json", z.object({ action: z.enum(["hide", "unhide", "delete"]) })),
      async (c) => {
        const { action } = c.req.valid("json");
        const id = Number(c.req.param("id"));
        const where = and(eq(items.id, id), eq(items.userId, c.get("userId")));
        const [existing] = await db.select().from(items).where(where).limit(1);
        if (!existing) return c.json({ error: "not found" }, 404);

        if (action === "delete") {
          await db.update(items).set({ deletedAt: new Date(), updatedAt: new Date() }).where(where);
        } else {
          await db
            .update(items)
            .set({ visibility: action === "hide" ? "private" : "public", updatedAt: new Date() })
            .where(where);
        }
        // Retract from followers when a federated item stops being public
        if ((action === "hide" || action === "delete") && existing.federatedAt) {
          await queue.send("federate-delete", { itemId: id }, { singletonKey: `fd-${id}` });
        }
        return c.json({ ok: true });
      },
    )

    // --- media upload ---
    .post("/media", async (c) => {
      const body = await c.req.parseBody();
      const file = body.file;
      if (!(file instanceof File)) return c.json({ error: "multipart 'file' required" }, 400);
      if (!file.type.startsWith("image/")) return c.json({ error: "images only (for now)" }, 415);
      const [me] = await db
        .select({ settings: users.settings })
        .from(users)
        .where(eq(users.id, c.get("userId")))
        .limit(1);
      const entitlements = getEntitlements(me?.settings);
      if (entitlements.maxUploadBytes === 0) {
        return c.json({ error: "uploads are not included in your plan" }, 403);
      }
      const cap = Math.min(entitlements.maxUploadBytes, MAX_UPLOAD_BYTES);
      if (file.size > cap) return c.json({ error: `file too large (${cap} bytes max)` }, 413);
      const alt = typeof body.alt === "string" ? body.alt : null;

      const stored = await processImage(storage, Buffer.from(await file.arrayBuffer()));
      const [row] = await db
        .insert(media)
        .values({
          userId: c.get("userId"),
          storageKey: stored.storageKey,
          url: stored.url,
          mime: stored.mime,
          width: stored.width,
          height: stored.height,
          sizeBytes: stored.sizeBytes,
          blurhash: stored.blurhash,
          alt,
        })
        .returning({ id: media.id, url: media.url });
      return c.json({ media: row }, 201);
    })

    // --- native posts (composer) ---
    .post(
      "/posts",
      zValidator(
        "json",
        z.discriminatedUnion("kind", [
          z.object({ kind: z.literal("note"), text: z.string().min(1).max(10_000) }),
          z.object({
            kind: z.literal("link"),
            url: z.url(),
            text: z.string().max(10_000).optional(),
          }),
          z.object({
            kind: z.literal("photo"),
            text: z.string().max(10_000).optional(),
            mediaIds: z.array(z.uuid()).min(1).max(4),
          }),
        ]),
      ),
      zValidator("query", z.object({ crosspost: z.string().optional() })),
      async (c) => {
        try {
          const result = await createPost(db, queue, c.get("userId"), c.req.valid("json"));
          // Fan out POSSE jobs for requested target connection ids (csv)
          const targets = (c.req.valid("query").crosspost ?? "")
            .split(",")
            .filter((s) => s.length > 0);
          for (const connectionId of targets) {
            await queue.send(
              "crosspost-item",
              { itemId: result.itemId, connectionId },
              { singletonKey: `xp-${result.itemId}-${connectionId}` },
            );
          }
          return c.json(result, 201);
        } catch (err) {
          return c.json({ error: err instanceof Error ? err.message : "post failed" }, 400);
        }
      },
    )

    // --- instance admin (owner only) ---
    .get("/admin/stats", async (c) => {
      const [me] = await db
        .select({ isOwner: users.isOwner })
        .from(users)
        .where(eq(users.id, c.get("userId")))
        .limit(1);
      if (!me?.isOwner) return c.json({ error: "forbidden" }, 403);
      const [userCount] = await db.select({ value: count() }).from(users);
      const [itemCount] = await db.select({ value: count() }).from(items);
      const [connectionCount] = await db.select({ value: count() }).from(connections);
      const userList = await db
        .select({
          id: users.id,
          username: users.username,
          email: users.email,
          isOwner: users.isOwner,
          createdAt: users.createdAt,
        })
        .from(users)
        .orderBy(desc(users.createdAt))
        .limit(100);
      return c.json({
        stats: {
          users: userCount?.value ?? 0,
          items: itemCount?.value ?? 0,
          connections: connectionCount?.value ?? 0,
        },
        users: userList,
      });
    })

    // --- Reader: following management ---
    .post(
      "/following/resolve",
      zValidator("json", z.object({ query: z.string().min(2).max(500) })),
      async (c) => {
        const [me] = await db
          .select({ username: users.username })
          .from(users)
          .where(eq(users.id, c.get("userId")))
          .limit(1);
        if (!me) return c.json({ error: "no user" }, 400);
        const query = c.req.valid("json").query;
        let actor = await resolveActor(fed, config, me.username, query);
        if (!actor) {
          // Not directly a fediverse actor — run site discovery: bare domains
          // get https://, HTML is checked for an AP actor first (richer,
          // push-based), then feed autodiscovery + conventional paths.
          const source = await discoverSource(config, query);
          if (source?.kind === "ap") {
            actor = await resolveActor(fed, config, me.username, source.actorUrl);
          }
          const feed = source?.kind === "feed" ? source : null;
          if (!actor && feed) {
            const [existingFeed] = await db
              .select({ id: connections.id })
              .from(connections)
              .where(
                and(
                  eq(connections.userId, c.get("userId")),
                  eq(connections.service, "rss"),
                  eq(connections.destination, "reader"),
                  sql`${connections.config}->>'feed_url' = ${feed.url}`,
                ),
              )
              .limit(1);
            return c.json({
              feed: { url: feed.url, title: feed.title },
              alreadyFollowing: existingFeed ? "accepted" : null,
            });
          }
          if (!actor) return c.json({ error: "could not resolve that handle or URL" }, 404);
        }
        const [existing] = await db
          .select({ id: following.id, state: following.state })
          .from(following)
          .where(and(eq(following.userId, c.get("userId")), eq(following.actorUri, actor.actorUri)))
          .limit(1);
        return c.json({ actor, alreadyFollowing: existing?.state ?? null });
      },
    )

    .get("/following", async (c) => {
      const rows = await db
        .select({
          id: following.id,
          actorUri: following.actorUri,
          handle: following.handle,
          name: following.name,
          avatarUrl: following.avatarUrl,
          url: following.url,
          state: following.state,
          acceptedAt: following.acceptedAt,
          createdAt: following.createdAt,
        })
        .from(following)
        .where(eq(following.userId, c.get("userId")))
        .orderBy(desc(following.createdAt));
      // RSS reader subscriptions are follows too — one unified list
      const feeds = await db
        .select({
          id: connections.id,
          displayName: connections.displayName,
          config: connections.config,
          status: connections.status,
          notifyOnNew: connections.notifyOnNew,
          createdAt: connections.createdAt,
        })
        .from(connections)
        .where(and(eq(connections.userId, c.get("userId")), eq(connections.destination, "reader")));
      const merged = [
        ...rows.map((r) => ({ ...r, kind: "ap" as const, notifyOnNew: false, titleFilter: "" })),
        ...feeds.map((f) => {
          const feedUrl = String((f.config as Record<string, unknown>).feed_url ?? "");
          let host = feedUrl;
          try {
            host = new URL(feedUrl).hostname;
          } catch {}
          return {
            id: `rss_${f.id}`,
            actorUri: feedUrl,
            handle: host,
            name: f.displayName,
            avatarUrl: null,
            url: feedUrl,
            state: f.status === "error" ? "error" : "accepted",
            acceptedAt: f.createdAt,
            createdAt: f.createdAt,
            kind: "rss" as const,
            notifyOnNew: f.notifyOnNew,
            titleFilter: String(
              ((f.config as Record<string, unknown>).filters as Record<string, unknown> | undefined)
                ?.title_regex ?? "",
            ),
          };
        }),
      ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      return c.json({ following: merged });
    })

    .post("/following", zValidator("json", z.object({ actorUri: z.url() })), async (c) => {
      const [me] = await db
        .select({ username: users.username })
        .from(users)
        .where(eq(users.id, c.get("userId")))
        .limit(1);
      if (!me) return c.json({ error: "no user" }, 400);
      // Re-resolve for fresh profile + validity (never trust client payloads)
      const actor = await resolveActor(fed, config, me.username, c.req.valid("json").actorUri);
      if (!actor) return c.json({ error: "could not resolve actor" }, 404);
      if (new URL(actor.actorUri).href.startsWith(config.PUBLIC_URL)) {
        return c.json({ error: "that's you" }, 400);
      }
      const [created] = await db
        .insert(following)
        .values({
          userId: c.get("userId"),
          actorUri: actor.actorUri,
          handle: actor.handle,
          name: actor.name,
          avatarUrl: actor.avatarUrl,
          summaryHtml: actor.summaryHtml,
          url: actor.url,
          inboxUrl: actor.inboxUrl,
          sharedInboxUrl: actor.sharedInboxUrl,
          state: "pending",
        })
        .onConflictDoNothing()
        .returning({ id: following.id });
      if (!created) return c.json({ error: "already following" }, 409);
      await queue.send(
        "send-follow",
        { followingId: created.id },
        { singletonKey: `follow-${created.id}` },
      );
      return c.json({ id: created.id }, 201);
    })

    .post("/following/:id/retry", async (c) => {
      const [row] = await db
        .select()
        .from(following)
        .where(and(eq(following.id, c.req.param("id")), eq(following.userId, c.get("userId"))))
        .limit(1);
      if (!row) return c.json({ error: "not found" }, 404);
      if (row.state === "accepted") return c.json({ error: "already accepted" }, 400);
      await db
        .update(following)
        .set({ state: "pending", updatedAt: new Date() })
        .where(eq(following.id, row.id));
      await queue.send(
        "send-follow",
        { followingId: row.id },
        { singletonKey: `follow-${row.id}-r${Date.now()}` },
      );
      return c.json({ ok: true });
    })

    .delete("/following/:id", async (c) => {
      const id = c.req.param("id");
      // RSS follow → delete the underlying reader connection (items cascade)
      if (id.startsWith("rss_")) {
        const deleted = await db
          .delete(connections)
          .where(
            and(
              eq(connections.id, id.slice(4)),
              eq(connections.userId, c.get("userId")),
              eq(connections.destination, "reader"),
            ),
          )
          .returning({ id: connections.id });
        if (deleted.length === 0) return c.json({ error: "not found" }, 404);
        return c.json({ ok: true });
      }
      const [row] = await db
        .select()
        .from(following)
        .where(and(eq(following.id, c.req.param("id")), eq(following.userId, c.get("userId"))))
        .limit(1);
      if (!row) return c.json({ error: "not found" }, 404);
      if (row.state === "accepted" || (row.state === "pending" && row.followActivityId)) {
        await db
          .update(following)
          .set({ state: "unfollowing", updatedAt: new Date() })
          .where(eq(following.id, row.id));
        await queue.send(
          "send-unfollow",
          { followingId: row.id },
          { singletonKey: `unfollow-${row.id}` },
        );
      } else {
        await db.delete(following).where(eq(following.id, row.id));
      }
      return c.json({ ok: true });
    })

    // --- Reader: the feed ---
    .get("/reader", async (c) => {
      const userId = c.get("userId");
      const unreadOnly = c.req.query("unread") === "1";
      const before = c.req.query("before");
      const conditions = [eq(inboxItems.userId, userId), isNull(inboxItems.deletedAt)];
      if (unreadOnly) conditions.push(isNull(inboxItems.readAt));
      // Source filter: ?sources=rss,mastodon (empty ⇒ nothing matches)
      const sourcesParam = c.req.query("sources");
      if (sourcesParam !== undefined) {
        const list = sourcesParam.split(",").filter(Boolean);
        conditions.push(list.length > 0 ? inArray(inboxItems.source, list) : sql`1=0`);
      }
      // Saved view: social (short notes) vs news (articles / titled)
      const view = c.req.query("view");
      if (view === "news") {
        conditions.push(
          sql`(${inboxItems.objectType} = 'Article' OR ${inboxItems.title} IS NOT NULL)`,
        );
      } else if (view === "social") {
        conditions.push(sql`${inboxItems.objectType} <> 'Article' AND ${inboxItems.title} IS NULL`);
      }
      if (before) {
        const [ms, id] = before.split(":");
        const ts = new Date(Number(ms));
        const beforeId = Number(id);
        if (!Number.isNaN(ts.getTime()) && !Number.isNaN(beforeId)) {
          const cursorCond = or(
            lt(inboxItems.publishedAt, ts),
            and(eq(inboxItems.publishedAt, ts), lt(inboxItems.id, beforeId)),
          );
          if (cursorCond) conditions.push(cursorCond);
        }
      }
      const rows = await db
        .select({
          id: inboxItems.id,
          source: inboxItems.source,
          objectType: inboxItems.objectType,
          followingId: inboxItems.followingId,
          connectionId: inboxItems.connectionId,
          authorName: inboxItems.authorName,
          authorHandle: inboxItems.authorHandle,
          authorUrl: inboxItems.authorUrl,
          authorAvatarUrl: inboxItems.authorAvatarUrl,
          boostedBy: inboxItems.boostedBy,
          interact: inboxItems.interact,
          likedAt: inboxItems.likedAt,
          boostedAt: inboxItems.boostedAt,
          title: inboxItems.title,
          summaryHtml: inboxItems.summaryHtml,
          bodyHtml: inboxItems.bodyHtml,
          url: inboxItems.url,
          imageUrl: inboxItems.imageUrl,
          publishedAt: inboxItems.publishedAt,
          readAt: inboxItems.readAt,
        })
        .from(inboxItems)
        .where(and(...conditions))
        .orderBy(desc(inboxItems.publishedAt), desc(inboxItems.id))
        .limit(41);
      const page = rows.slice(0, 40);
      const last = page[page.length - 1];
      const [unread] = await db
        .select({ value: count() })
        .from(inboxItems)
        .where(
          and(
            eq(inboxItems.userId, userId),
            isNull(inboxItems.readAt),
            isNull(inboxItems.deletedAt),
          ),
        );
      // Sources present in the feed (for filter chips)
      const sourceRows = await db
        .select({ source: inboxItems.source, count: count() })
        .from(inboxItems)
        .where(and(eq(inboxItems.userId, userId), isNull(inboxItems.deletedAt)))
        .groupBy(inboxItems.source)
        .orderBy(desc(count()));
      return c.json({
        items: page,
        nextCursor: rows.length > 40 && last ? `${last.publishedAt.getTime()}:${last.id}` : null,
        unreadCount: unread?.value ?? 0,
        sources: sourceRows,
      });
    })

    .patch(
      "/reader/:id",
      zValidator("json", z.object({ action: z.enum(["read", "unread"]) })),
      async (c) => {
        const { action } = c.req.valid("json");
        await db
          .update(inboxItems)
          .set({ readAt: action === "read" ? new Date() : null })
          .where(
            and(
              eq(inboxItems.id, Number(c.req.param("id"))),
              eq(inboxItems.userId, c.get("userId")),
            ),
          );
        return c.json({ ok: true });
      },
    )

    .post("/reader/read-all", async (c) => {
      await db
        .update(inboxItems)
        .set({ readAt: new Date() })
        .where(and(eq(inboxItems.userId, c.get("userId")), isNull(inboxItems.readAt)));
      return c.json({ ok: true });
    })

    // Background-fetch poll: new items since ?since= from notify-enabled feeds.
    // Returns server `now` so the runner's next cursor is clock-skew-proof.
    .get("/reader/notify-check", async (c) => {
      const userId = c.get("userId");
      const now = new Date();
      const sinceRaw = c.req.query("since");
      const since = sinceRaw ? new Date(sinceRaw) : null;
      if (!since || Number.isNaN(since.getTime())) {
        // First run: nothing to report, just seed the cursor
        return c.json({ count: 0, latest: null, now: now.toISOString() });
      }
      const rows = await db
        .select({
          id: inboxItems.id,
          title: inboxItems.title,
          authorName: inboxItems.authorName,
          receivedAt: inboxItems.receivedAt,
        })
        .from(inboxItems)
        .innerJoin(connections, eq(inboxItems.connectionId, connections.id))
        .where(
          and(
            eq(inboxItems.userId, userId),
            eq(connections.notifyOnNew, true),
            gt(inboxItems.receivedAt, since),
            isNull(inboxItems.deletedAt),
          ),
        )
        .orderBy(desc(inboxItems.receivedAt))
        .limit(50);
      const newest = rows[0];
      return c.json({
        count: rows.length,
        // Per-item list so the phone can schedule one notification per article.
        items: rows.map((r) => ({ id: r.id, title: r.title, author: r.authorName })),
        // Kept for older installed builds whose runner reads count/latest only.
        latest: newest ? { id: newest.id, title: newest.title, author: newest.authorName } : null,
        now: now.toISOString(),
      });
    })

    // One author's items + their subscription (for the header + unfollow).
    // `key` is the same id the /following list uses: a following-row uuid
    // (AP) or `rss_<connectionId>`. Registered before /reader/:id so the
    // numeric-id route can't shadow it.
    .get(
      "/reader/author/:key",
      zValidator("query", z.object({ before: z.string().optional() })),
      async (c) => {
        const userId = c.get("userId");
        const key = c.req.param("key");
        const before = c.req.valid("query").before;
        const isRss = key.startsWith("rss_");

        // Resolve the subscription header + the item filter for this author.
        let author: {
          id: string;
          name: string | null;
          handle: string | null;
          avatarUrl: string | null;
          url: string | null;
          source: string;
          state: string;
          following: boolean;
        } | null = null;
        let itemFilter: SQL | undefined;

        if (isRss) {
          const connId = key.slice(4);
          const [conn] = await db
            .select({
              displayName: connections.displayName,
              config: connections.config,
              status: connections.status,
            })
            .from(connections)
            .where(
              and(
                eq(connections.id, connId),
                eq(connections.userId, userId),
                eq(connections.destination, "reader"),
              ),
            )
            .limit(1);
          if (conn) {
            const feedUrl = String((conn.config as Record<string, unknown>).feed_url ?? "");
            let host = feedUrl;
            try {
              host = new URL(feedUrl).hostname;
            } catch {}
            author = {
              id: key,
              name: conn.displayName,
              handle: host,
              avatarUrl: null,
              url: feedUrl,
              source: "rss",
              state: conn.status === "error" ? "error" : "accepted",
              following: true,
            };
          }
          itemFilter = eq(inboxItems.connectionId, connId);
        } else {
          // AP key must be a uuid — a bare eq() on a non-uuid throws in pg.
          if (!/^[0-9a-f-]{36}$/i.test(key)) return c.json({ error: "not found" }, 404);
          const [row] = await db
            .select({
              name: following.name,
              handle: following.handle,
              avatarUrl: following.avatarUrl,
              url: following.url,
              state: following.state,
            })
            .from(following)
            .where(and(eq(following.id, key), eq(following.userId, userId)))
            .limit(1);
          if (row) {
            author = {
              id: key,
              name: row.name,
              handle: row.handle,
              avatarUrl: row.avatarUrl,
              url: row.url,
              source: "ap",
              state: row.state,
              following: row.state === "accepted" || row.state === "pending",
            };
          }
          itemFilter = eq(inboxItems.followingId, key);
        }

        if (!author) return c.json({ error: "not found" }, 404);

        const conditions = [
          eq(inboxItems.userId, userId),
          isNull(inboxItems.deletedAt),
          itemFilter,
        ];
        if (before) {
          const [ms, id] = before.split(":");
          const ts = new Date(Number(ms));
          const beforeId = Number(id);
          if (!Number.isNaN(ts.getTime()) && !Number.isNaN(beforeId)) {
            const cursorCond = or(
              lt(inboxItems.publishedAt, ts),
              and(eq(inboxItems.publishedAt, ts), lt(inboxItems.id, beforeId)),
            );
            if (cursorCond) conditions.push(cursorCond);
          }
        }
        const rows = await db
          .select({
            id: inboxItems.id,
            source: inboxItems.source,
            objectType: inboxItems.objectType,
            followingId: inboxItems.followingId,
            connectionId: inboxItems.connectionId,
            authorName: inboxItems.authorName,
            authorHandle: inboxItems.authorHandle,
            authorUrl: inboxItems.authorUrl,
            authorAvatarUrl: inboxItems.authorAvatarUrl,
            boostedBy: inboxItems.boostedBy,
            interact: inboxItems.interact,
            likedAt: inboxItems.likedAt,
            boostedAt: inboxItems.boostedAt,
            title: inboxItems.title,
            summaryHtml: inboxItems.summaryHtml,
            bodyHtml: inboxItems.bodyHtml,
            url: inboxItems.url,
            imageUrl: inboxItems.imageUrl,
            publishedAt: inboxItems.publishedAt,
            readAt: inboxItems.readAt,
          })
          .from(inboxItems)
          .where(and(...conditions))
          .orderBy(desc(inboxItems.publishedAt), desc(inboxItems.id))
          .limit(41);
        const page = rows.slice(0, 40);
        const last = page[page.length - 1];
        // Refine the header chip to the items' real network (mastodon/bluesky/ap).
        if (page[0]) author.source = page[0].source;
        return c.json({
          author,
          items: page,
          nextCursor: rows.length > 40 && last ? `${last.publishedAt.getTime()}:${last.id}` : null,
        });
      },
    )

    // Single item, for the notification-tap deep link (the list is paginated
    // by publishedAt, so a just-received old article may not be on page one).
    // Registered after /reader/notify-check so :id can't shadow it.
    .get("/reader/:id", async (c) => {
      const id = Number(c.req.param("id"));
      if (!Number.isInteger(id)) return c.json({ error: "bad id" }, 400);
      const [item] = await db
        .select({
          id: inboxItems.id,
          source: inboxItems.source,
          objectType: inboxItems.objectType,
          followingId: inboxItems.followingId,
          connectionId: inboxItems.connectionId,
          authorName: inboxItems.authorName,
          authorHandle: inboxItems.authorHandle,
          authorUrl: inboxItems.authorUrl,
          authorAvatarUrl: inboxItems.authorAvatarUrl,
          boostedBy: inboxItems.boostedBy,
          interact: inboxItems.interact,
          likedAt: inboxItems.likedAt,
          boostedAt: inboxItems.boostedAt,
          title: inboxItems.title,
          summaryHtml: inboxItems.summaryHtml,
          bodyHtml: inboxItems.bodyHtml,
          url: inboxItems.url,
          imageUrl: inboxItems.imageUrl,
          publishedAt: inboxItems.publishedAt,
          readAt: inboxItems.readAt,
        })
        .from(inboxItems)
        .where(
          and(
            eq(inboxItems.id, id),
            eq(inboxItems.userId, c.get("userId")),
            isNull(inboxItems.deletedAt),
          ),
        )
        .limit(1);
      if (!item) return c.json({ error: "not found" }, 404);
      return c.json({ item });
    })

    // --- Reader interactions: like/boost/reply via the item's source network ---
    .post(
      "/reader/:id/interact",
      zValidator(
        "json",
        z.object({
          action: z.enum(["like", "boost", "reply"]),
          /** Reply text (required for action=reply) */
          text: z.string().min(1).max(2000).optional(),
        }),
      ),
      async (c) => {
        const { action, text } = c.req.valid("json");
        if (action === "reply" && !text) return c.json({ error: "reply needs text" }, 400);
        const [item] = await db
          .select()
          .from(inboxItems)
          .where(
            and(
              eq(inboxItems.id, Number(c.req.param("id"))),
              eq(inboxItems.userId, c.get("userId")),
            ),
          )
          .limit(1);
        if (!item) return c.json({ error: "not found" }, 404);
        const ref = item.interact as {
          service?: string;
          statusId?: string;
          instance?: string;
          uri?: string;
          cid?: string;
          root?: { uri: string; cid: string };
        } | null;
        if (!ref?.service || !item.connectionId) {
          return c.json({ error: "this item's source doesn't support interactions yet" }, 400);
        }
        const [conn] = await db
          .select()
          .from(connections)
          .where(eq(connections.id, item.connectionId))
          .limit(1);
        if (!conn?.accessTokenEnc) {
          return c.json({ error: "the source connection has no credential" }, 400);
        }
        const token = decryptSecretToString(conn.accessTokenEnc, config.LIFEPRESS_SECRET);
        const safeFetch = createSafeFetch({
          allowPrivate: config.PUBLIC_URL.startsWith("http://"),
        });

        try {
          if (ref.service === "mastodon") {
            const instance = ref.instance ?? (conn.config as { instance?: string }).instance;
            if (!instance || !ref.statusId) return c.json({ error: "bad interact ref" }, 400);
            const base = instance.startsWith("http")
              ? instance.replace(/\/$/, "")
              : `https://${instance}`;
            const headers = {
              authorization: `Bearer ${token}`,
              "content-type": "application/json",
            };
            const endpoint =
              action === "like"
                ? `${base}/api/v1/statuses/${ref.statusId}/favourite`
                : action === "boost"
                  ? `${base}/api/v1/statuses/${ref.statusId}/reblog`
                  : `${base}/api/v1/statuses`;
            const res = await safeFetch(endpoint, {
              method: "POST",
              headers,
              body:
                action === "reply"
                  ? JSON.stringify({ status: text, in_reply_to_id: ref.statusId })
                  : "{}",
            });
            if (!res.ok) {
              return c.json({ error: `mastodon replied HTTP ${res.status}` }, 502);
            }
          } else if (ref.service === "bluesky") {
            if (!ref.uri || !ref.cid) return c.json({ error: "bad interact ref" }, 400);
            const handle = (conn.config as { handle?: string }).handle;
            const sessionRes = await safeFetch(
              "https://bsky.social/xrpc/com.atproto.server.createSession",
              {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ identifier: handle, password: token }),
              },
            );
            if (!sessionRes.ok) return c.json({ error: "bluesky login failed" }, 502);
            const session = (await sessionRes.json()) as { accessJwt: string; did: string };
            const now = new Date().toISOString();
            const subject = { uri: ref.uri, cid: ref.cid };
            const record =
              action === "like"
                ? { collection: "app.bsky.feed.like", record: { subject, createdAt: now } }
                : action === "boost"
                  ? { collection: "app.bsky.feed.repost", record: { subject, createdAt: now } }
                  : {
                      collection: "app.bsky.feed.post",
                      record: {
                        text,
                        reply: { root: ref.root ?? subject, parent: subject },
                        createdAt: now,
                      },
                    };
            const res = await safeFetch("https://bsky.social/xrpc/com.atproto.repo.createRecord", {
              method: "POST",
              headers: {
                authorization: `Bearer ${session.accessJwt}`,
                "content-type": "application/json",
              },
              body: JSON.stringify({ repo: session.did, ...record }),
            });
            if (!res.ok) return c.json({ error: `bluesky replied HTTP ${res.status}` }, 502);
          } else {
            return c.json({ error: `unsupported service "${ref.service}"` }, 400);
          }
        } catch (err) {
          return c.json({ error: err instanceof Error ? err.message : "interaction failed" }, 502);
        }

        if (action === "like" || action === "boost") {
          await db
            .update(inboxItems)
            .set(action === "like" ? { likedAt: new Date() } : { boostedAt: new Date() })
            .where(eq(inboxItems.id, item.id));
        }
        return c.json({ ok: true });
      },
    )

    // --- Notifications: interactions on YOUR content + new followers ---
    .get("/notifications", async (c) => {
      const userId = c.get("userId");
      const before = c.req.query("before");
      const conditions = [eq(notifications.userId, userId)];
      if (before) {
        const [ms, id] = before.split(":");
        const ts = new Date(Number(ms));
        const beforeId = Number(id);
        if (!Number.isNaN(ts.getTime()) && !Number.isNaN(beforeId)) {
          const cursorCond = or(
            lt(notifications.createdAt, ts),
            and(eq(notifications.createdAt, ts), lt(notifications.id, beforeId)),
          );
          if (cursorCond) conditions.push(cursorCond);
        }
      }
      const rows = await db
        .select({
          id: notifications.id,
          type: notifications.type,
          actorName: notifications.actorName,
          actorHandle: notifications.actorHandle,
          actorUrl: notifications.actorUrl,
          actorAvatarUrl: notifications.actorAvatarUrl,
          targetSnippet: notifications.targetSnippet,
          targetUri: notifications.targetUri,
          replyUrl: notifications.replyUrl,
          replyBodyHtml: notifications.replyBodyHtml,
          createdAt: notifications.createdAt,
          readAt: notifications.readAt,
        })
        .from(notifications)
        .where(and(...conditions))
        .orderBy(desc(notifications.createdAt), desc(notifications.id))
        .limit(41);
      const page = rows.slice(0, 40);
      const last = page[page.length - 1];
      const [unread] = await db
        .select({ value: count() })
        .from(notifications)
        .where(and(eq(notifications.userId, userId), isNull(notifications.readAt)));
      return c.json({
        notifications: page,
        nextCursor: rows.length > 40 && last ? `${last.createdAt.getTime()}:${last.id}` : null,
        unreadCount: unread?.value ?? 0,
      });
    })

    .post("/notifications/read-all", async (c) => {
      await db
        .update(notifications)
        .set({ readAt: new Date() })
        .where(and(eq(notifications.userId, c.get("userId")), isNull(notifications.readAt)));
      return c.json({ ok: true });
    })

    .patch(
      "/notifications/:id",
      zValidator("json", z.object({ action: z.enum(["read", "unread"]) })),
      async (c) => {
        const { action } = c.req.valid("json");
        await db
          .update(notifications)
          .set({ readAt: action === "read" ? new Date() : null })
          .where(
            and(
              eq(notifications.id, Number(c.req.param("id"))),
              eq(notifications.userId, c.get("userId")),
            ),
          );
        return c.json({ ok: true });
      },
    )

    // --- Push devices: the native app registers its APNs token here ---
    .post(
      "/push-devices",
      zValidator(
        "json",
        z.object({
          deviceToken: z.string().min(16).max(256),
          platform: z.enum(["ios"]).default("ios"),
        }),
      ),
      async (c) => {
        const { deviceToken, platform } = c.req.valid("json");
        await db
          .insert(pushDevices)
          .values({ userId: c.get("userId"), deviceToken, platform })
          .onConflictDoUpdate({
            target: [pushDevices.userId, pushDevices.deviceToken],
            set: { lastSeenAt: new Date() },
          });
        return c.json({ ok: true }, 201);
      },
    )

    .delete("/push-devices", async (c) => {
      await db.delete(pushDevices).where(eq(pushDevices.userId, c.get("userId")));
      return c.json({ ok: true });
    })

    // --- Search: full-text across your reader + your own posts ---
    .get("/search", async (c) => {
      const userId = c.get("userId");
      const q = (c.req.query("q") ?? "").trim();
      const scope = c.req.query("scope") ?? "all"; // all | reader | posts
      if (q.length < 2) return c.json({ results: [] });
      const tsq = sql`websearch_to_tsquery('english', ${q})`;
      const limit = 30;

      const readerHits =
        scope === "posts"
          ? []
          : await db
              .select({
                id: inboxItems.id,
                kind: sql<string>`'reader'`,
                title: inboxItems.title,
                bodyHtml: inboxItems.bodyHtml,
                summaryHtml: inboxItems.summaryHtml,
                url: inboxItems.url,
                author: inboxItems.authorName,
                source: inboxItems.source,
                publishedAt: inboxItems.publishedAt,
                rank: sql<number>`ts_rank(inbox_items.search_tsv, ${tsq})`,
              })
              .from(inboxItems)
              .where(
                and(
                  eq(inboxItems.userId, userId),
                  isNull(inboxItems.deletedAt),
                  sql`inbox_items.search_tsv @@ ${tsq}`,
                ),
              )
              .orderBy(sql`ts_rank(inbox_items.search_tsv, ${tsq}) DESC`)
              .limit(limit);

      const postHits =
        scope === "reader"
          ? []
          : await db
              .select({
                id: sql<number>`${items.id}`,
                kind: sql<string>`'post'`,
                title: items.title,
                bodyHtml: items.bodyHtml,
                summaryHtml: items.summaryHtml,
                url: sql<string | null>`'/@me/items/' || ${items.publicId}`,
                author: sql<string | null>`NULL`,
                source: items.service,
                publishedAt: items.publishedAt,
                rank: sql<number>`ts_rank(items.search_tsv, ${tsq})`,
              })
              .from(items)
              .where(
                and(
                  eq(items.userId, userId),
                  isNull(items.deletedAt),
                  sql`items.search_tsv @@ ${tsq}`,
                ),
              )
              .orderBy(sql`ts_rank(items.search_tsv, ${tsq}) DESC`)
              .limit(limit);

      const results = [...readerHits, ...postHits]
        .sort((a, b) => b.rank - a.rank)
        .slice(0, limit)
        .map((r) => ({
          ...r,
          // strip HTML for a compact snippet
          snippet:
            r.title ??
            (r.bodyHtml ?? r.summaryHtml ?? "")
              .replace(/<[^>]+>/g, " ")
              .slice(0, 160)
              .trim(),
        }));
      return c.json({ results });
    });

  return api;
}

export type Api = ReturnType<typeof createApi>;
