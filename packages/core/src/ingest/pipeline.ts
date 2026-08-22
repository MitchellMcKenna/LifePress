/**
 * The ingest pipeline — the modern `pre_db`. Every normalized item passes
 * through this middleware chain before it is stored. Third-party plugins
 * extend it via registerIngestMiddleware().
 */
import sanitizeHtml from "sanitize-html";

/** Loose structural copy of @lifepress/connectors' NormalizedItem (no dep cycle). */
export interface IngestItem {
  externalId: string;
  verb: string;
  objectType: string;
  as2: Record<string, unknown>;
  publishedAt: Date;
  title?: string | null;
  summaryHtml?: string | null;
  bodyHtml?: string | null;
  url?: string | null;
  imageUrl?: string | null;
  tags?: string[];
  // Reader-destination passthrough (per-item author on home feeds)
  author?: {
    name?: string | null;
    handle?: string | null;
    url?: string | null;
    avatarUrl?: string | null;
  } | null;
  boostedBy?: { name?: string | null; handle?: string | null; url?: string | null } | null;
  interact?: Record<string, unknown> | null;
}

export interface IngestContext {
  userId: string;
  connectionId: string | null;
  service: string;
  /** Per-connection filter config (connections.config.filters) */
  filters: Record<string, unknown>;
}

/** Return null to drop the item (not an error). */
export type IngestMiddleware = (
  item: IngestItem,
  ctx: IngestContext,
  next: (item: IngestItem) => Promise<IngestItem | null>,
) => Promise<IngestItem | null>;

const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [...sanitizeHtml.defaults.allowedTags, "img", "figure", "figcaption"],
  allowedAttributes: {
    ...sanitizeHtml.defaults.allowedAttributes,
    img: ["src", "srcset", "alt", "title", "width", "height", "loading"],
    a: ["href", "title", "rel"],
  },
  // Feeds embed http images; keep only web schemes
  allowedSchemes: ["http", "https", "mailto"],
};

/** Sanitize remote/untrusted HTML (AP content, actor bios, feed bodies). */
export function sanitizeRemoteHtml(html: string): string;
export function sanitizeRemoteHtml(html: string | null | undefined): string | null;
export function sanitizeRemoteHtml(html: string | null | undefined): string | null {
  return html == null ? null : sanitizeHtml(html, SANITIZE_OPTIONS);
}

export const sanitizeMiddleware: IngestMiddleware = async (item, _ctx, next) => {
  const clean = (html: string | null | undefined) =>
    html == null ? html : sanitizeHtml(html, SANITIZE_OPTIONS);
  const as2 = { ...item.as2 };
  if (typeof as2.content === "string") as2.content = sanitizeHtml(as2.content, SANITIZE_OPTIONS);
  return next({
    ...item,
    as2,
    bodyHtml: clean(item.bodyHtml) ?? null,
    summaryHtml: clean(item.summaryHtml) ?? null,
  });
};

/**
 * Config-driven drops, e.g. filters: { exclude_verbs: ["pushed"],
 * keyword_blocklist: [...], title_regex: "Most (Pirated|Torrented) Movies" }
 */
export const connectionFiltersMiddleware: IngestMiddleware = async (item, ctx, next) => {
  const excludeVerbs = ctx.filters.exclude_verbs;
  if (Array.isArray(excludeVerbs) && excludeVerbs.includes(item.verb)) return null;
  const blocklist = ctx.filters.keyword_blocklist;
  if (Array.isArray(blocklist)) {
    const haystack = `${item.title ?? ""} ${item.bodyHtml ?? ""}`.toLowerCase();
    if (blocklist.some((k) => typeof k === "string" && haystack.includes(k.toLowerCase()))) {
      return null;
    }
  }
  // Keep-only: title must match. Patterns are validated on save; a bad one here fails open.
  const titleRegex = ctx.filters.title_regex;
  if (typeof titleRegex === "string" && titleRegex.trim()) {
    try {
      // ponytail: title sliced to bound regex backtracking; swap in RE2 if patterns get hostile
      if (!new RegExp(titleRegex, "i").test((item.title ?? "").slice(0, 300))) return null;
    } catch {
      // unparseable pattern — don't silently swallow the feed
    }
  }
  return next(item);
};

export const extractImageMiddleware: IngestMiddleware = async (item, _ctx, next) => {
  if (!item.imageUrl && item.bodyHtml) {
    const match = item.bodyHtml.match(/<img[^>]+src=["']([^"']+)["']/i);
    if (match?.[1]?.startsWith("http")) {
      return next({ ...item, imageUrl: match[1] });
    }
  }
  return next(item);
};

export const normalizeTagsMiddleware: IngestMiddleware = async (item, _ctx, next) => {
  const tags = [...new Set((item.tags ?? []).map((t) => t.trim().toLowerCase()).filter(Boolean))];
  return next({ ...item, tags });
};

const builtinChain: IngestMiddleware[] = [
  sanitizeMiddleware,
  connectionFiltersMiddleware,
  extractImageMiddleware,
  normalizeTagsMiddleware,
];

const extensions: IngestMiddleware[] = [];

/** Plugin API: append a middleware to the ingest chain (runs after built-ins). */
export function registerIngestMiddleware(middleware: IngestMiddleware): void {
  extensions.push(middleware);
}

export async function runIngestPipeline(
  item: IngestItem,
  ctx: IngestContext,
): Promise<IngestItem | null> {
  const chain = [...builtinChain, ...extensions];
  const run = async (index: number, current: IngestItem): Promise<IngestItem | null> => {
    const middleware = chain[index];
    if (!middleware) return current;
    return middleware(current, ctx, (nextItem) => run(index + 1, nextItem));
  };
  return run(0, item);
}
