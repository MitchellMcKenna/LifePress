import { type Database, items, itemTags, tags } from "@lifepress/db";
import { and, desc, eq, exists, gt, isNull, lt, or } from "drizzle-orm";
import type { TimelineItem } from "./pages.ts";

const PAGE_SIZE = 20;

/** Columns that make up a TimelineItem row (shared across queries). */
const TIMELINE_COLUMNS = {
  id: items.id,
  publicId: items.publicId,
  service: items.service,
  verb: items.verb,
  objectType: items.objectType,
  title: items.title,
  bodyHtml: items.bodyHtml,
  summaryHtml: items.summaryHtml,
  url: items.url,
  imageUrl: items.imageUrl,
  publishedAt: items.publishedAt,
} as const;

export interface TimelineQuery {
  before?: string | undefined; // cursor: "<publishedAtMs>_<id>"
  service?: string | undefined;
  tag?: string | undefined; // tag slug
}

export async function getTimeline(
  db: Database,
  userId: string,
  query: TimelineQuery,
): Promise<{ items: TimelineItem[]; nextCursor: string | null }> {
  const conditions = [
    eq(items.userId, userId),
    eq(items.visibility, "public"),
    isNull(items.deletedAt),
  ];
  if (query.service) conditions.push(eq(items.service, query.service));
  if (query.tag) {
    conditions.push(
      exists(
        db
          .select({ one: itemTags.itemId })
          .from(itemTags)
          .innerJoin(tags, eq(itemTags.tagId, tags.id))
          .where(and(eq(itemTags.itemId, items.id), eq(tags.slug, query.tag))),
      ),
    );
  }

  if (query.before) {
    const [ms, id] = query.before.split("_");
    const publishedAt = new Date(Number(ms));
    const beforeId = Number(id);
    if (!Number.isNaN(publishedAt.getTime()) && !Number.isNaN(beforeId)) {
      const cursorCondition = or(
        lt(items.publishedAt, publishedAt),
        and(eq(items.publishedAt, publishedAt), lt(items.id, beforeId)),
      );
      if (cursorCondition) conditions.push(cursorCondition);
    }
  }

  const rows = await db
    .select(TIMELINE_COLUMNS)
    .from(items)
    .where(and(...conditions))
    .orderBy(desc(items.publishedAt), desc(items.id))
    .limit(PAGE_SIZE + 1);

  const page = rows.slice(0, PAGE_SIZE);
  const last = page[page.length - 1];
  return {
    items: page,
    nextCursor: rows.length > PAGE_SIZE && last ? `${last.publishedAt.getTime()}_${last.id}` : null,
  };
}

export async function getItemByPublicId(db: Database, userId: string, publicId: string) {
  const [row] = await db
    .select({
      ...TIMELINE_COLUMNS,
      visibility: items.visibility,
      deletedAt: items.deletedAt,
      syndications: items.syndications,
    })
    .from(items)
    .where(and(eq(items.userId, userId), eq(items.publicId, publicId)))
    .limit(1);
  if (row?.visibility !== "public" || row.deletedAt) return null;
  return row;
}

/**
 * Owner's designated "featured" source: content they want highlighted.
 * Surfaced either as a single pinned-latest hero or as a Featured shelf
 * (sidebar on desktop, carousel on mobile). Recency-gated by freshDays.
 */
export interface FeaturedSource {
  kind: "none" | "native" | "type" | "service";
  value?: string | undefined;
  mode: "pin" | "shelf";
  /** Freshness window in days; null = always (ignore age). */
  freshDays: number | null;
}

/** Default: your blog (newest Article), pinned while fresh within a month. */
export const DEFAULT_FEATURED: FeaturedSource = {
  kind: "type",
  value: "Article",
  mode: "pin",
  freshDays: 30,
};

/** Read the featured source from users.settings, applying defaults. */
export function parseFeatured(settings: unknown): FeaturedSource {
  const f = (
    settings as {
      featured?: Partial<FeaturedSource> & { pin?: boolean; pinDays?: number | null };
    } | null
  )?.featured;
  if (!f || typeof f !== "object") return DEFAULT_FEATURED;
  return {
    kind: f.kind ?? "type",
    value: f.value,
    mode: f.mode === "shelf" ? "shelf" : "pin",
    freshDays: f.freshDays === undefined ? (f.pinDays ?? 30) : f.freshDays,
  };
}

/** Shared source predicate for pin + shelf; null when the source is unset. */
function featuredConditions(userId: string, featured: FeaturedSource) {
  const conditions = [
    eq(items.userId, userId),
    eq(items.visibility, "public"),
    isNull(items.deletedAt),
  ];
  if (featured.kind === "native") conditions.push(eq(items.service, "native"));
  else if (featured.kind === "service" && featured.value)
    conditions.push(eq(items.service, featured.value));
  else if (featured.kind === "type" && featured.value)
    // "My blog posts/photos" = the owner's OWN content of that type (native +
    // imported), never a mirrored external feed (which keeps its connection).
    conditions.push(eq(items.objectType, featured.value), isNull(items.connectionId));
  else return null;
  return conditions;
}

function isFresh(publishedAt: Date, freshDays: number | null): boolean {
  if (freshDays == null) return true;
  return publishedAt > new Date(Date.now() - freshDays * 86_400_000);
}

/** Burst-grouping preference (default on). */
export function parseGrouping(settings: unknown): boolean {
  return (settings as { grouping?: boolean } | null)?.grouping !== false;
}

/**
 * Newest public item matching the featured source, within the freshness
 * window. Returns null when pinning is off, the source is "none", or nothing
 * fresh matches (so a dormant blog quietly stops pinning).
 */
export async function getPinnedItem(
  db: Database,
  userId: string,
  featured: FeaturedSource,
): Promise<TimelineItem | null> {
  if (featured.mode !== "pin" || featured.kind === "none") return null;
  const conditions = featuredConditions(userId, featured);
  if (!conditions) return null;
  if (featured.freshDays != null) {
    conditions.push(gt(items.publishedAt, new Date(Date.now() - featured.freshDays * 86_400_000)));
  }
  const [row] = await db
    .select(TIMELINE_COLUMNS)
    .from(items)
    .where(and(...conditions))
    .orderBy(desc(items.publishedAt), desc(items.id))
    .limit(1);
  return row ?? null;
}

/**
 * Recent items for the Featured shelf. Recency-gated: returns [] unless the
 * newest featured item is within freshDays (so the shelf appears only when
 * there's something recent), then shows up to `limit` recent items.
 */
export async function getFeaturedItems(
  db: Database,
  userId: string,
  featured: FeaturedSource,
  limit = 6,
): Promise<TimelineItem[]> {
  if (featured.mode !== "shelf" || featured.kind === "none") return [];
  const conditions = featuredConditions(userId, featured);
  if (!conditions) return [];
  const rows = await db
    .select(TIMELINE_COLUMNS)
    .from(items)
    .where(and(...conditions))
    .orderBy(desc(items.publishedAt), desc(items.id))
    .limit(limit);
  const newest = rows[0];
  if (!newest || !isFresh(newest.publishedAt, featured.freshDays)) return [];
  return rows;
}

/** Distinct services present in a user's public items (for the featured picker). */
export async function listItemServices(db: Database, userId: string): Promise<string[]> {
  const rows = await db
    .selectDistinct({ service: items.service })
    .from(items)
    .where(and(eq(items.userId, userId), eq(items.visibility, "public"), isNull(items.deletedAt)))
    .orderBy(items.service);
  return rows.map((r) => r.service);
}
