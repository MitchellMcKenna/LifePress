import { type Database, items, itemTags, tags } from "@lifepress/db";
import { and, desc, eq, exists, isNull, lt, or } from "drizzle-orm";
import type { TimelineItem } from "./pages.ts";

const PAGE_SIZE = 20;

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
    .select({
      id: items.id,
      publicId: items.publicId,
      service: items.service,
      verb: items.verb,
      title: items.title,
      bodyHtml: items.bodyHtml,
      summaryHtml: items.summaryHtml,
      url: items.url,
      imageUrl: items.imageUrl,
      publishedAt: items.publishedAt,
    })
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
      id: items.id,
      publicId: items.publicId,
      service: items.service,
      verb: items.verb,
      title: items.title,
      bodyHtml: items.bodyHtml,
      summaryHtml: items.summaryHtml,
      url: items.url,
      imageUrl: items.imageUrl,
      publishedAt: items.publishedAt,
      visibility: items.visibility,
      deletedAt: items.deletedAt,
      syndications: items.syndications,
    })
    .from(items)
    .where(and(eq(items.userId, userId), eq(items.publicId, publicId)))
    .limit(1);
  if (!row || row.visibility !== "public" || row.deletedAt) return null;
  return row;
}
