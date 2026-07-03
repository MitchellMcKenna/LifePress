/**
 * The parseFeed seam: feedsmith behind a stable internal shape so the parser
 * can be swapped without touching connectors.
 */
import { parseFeed } from "feedsmith";

export interface ParsedFeedItem {
  /** guid/id/url — best stable identifier available */
  id: string;
  url: string | null;
  title: string | null;
  contentHtml: string | null;
  summary: string | null;
  publishedAt: Date | null;
  imageUrl: string | null;
  tags: string[];
}

export interface ParsedFeed {
  title: string | null;
  siteUrl: string | null;
  items: ParsedFeedItem[];
}

/** Atom Text nodes can be strings or {value} objects depending on source. */
function text(v: unknown): string | null {
  if (typeof v === "string") return v;
  if (v && typeof v === "object" && "value" in v && typeof v.value === "string") return v.value;
  return null;
}

function toDate(v: unknown): Date | null {
  if (v instanceof Date) return v;
  if (typeof v === "string") {
    const d = new Date(v);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  return null;
}

export function parseFeedText(value: string): ParsedFeed {
  const result = parseFeed(value);

  switch (result.format) {
    case "rss":
    case "rdf": {
      const feed = result.feed as {
        title?: string;
        link?: string;
        items?: Array<Record<string, unknown>>;
      };
      return {
        title: feed.title ?? null,
        siteUrl: feed.link ?? null,
        items: (feed.items ?? []).map((item) => {
          const guid = item.guid as { value?: string } | undefined;
          const link = typeof item.link === "string" ? item.link : null;
          const contentNs = item.content as { encoded?: string } | undefined;
          const enclosures = item.enclosures as Array<{ url?: string; type?: string }> | undefined;
          const media = item.media as
            | { contents?: Array<{ url?: string }>; thumbnails?: Array<{ url?: string }> }
            | undefined;
          const categories = item.categories as
            | Array<{ name?: string; value?: string }>
            | undefined;
          return {
            id: guid?.value ?? link ?? text(item.title) ?? JSON.stringify(item).slice(0, 128),
            url: link,
            title: text(item.title),
            contentHtml: contentNs?.encoded ?? text(item.description),
            summary: text(item.description),
            publishedAt: toDate(item.pubDate),
            imageUrl:
              enclosures?.find((e) => e.type?.startsWith("image/"))?.url ??
              media?.thumbnails?.[0]?.url ??
              media?.contents?.[0]?.url ??
              null,
            tags: (categories ?? [])
              .map((c) => c.name ?? c.value)
              .filter((t): t is string => typeof t === "string"),
          };
        }),
      };
    }
    case "atom": {
      const feed = result.feed as {
        title?: unknown;
        links?: Array<{ href?: string; rel?: string }>;
        entries?: Array<Record<string, unknown>>;
      };
      const alt = (links?: Array<{ href?: string; rel?: string }>) =>
        links?.find((l) => l.rel === "alternate" || l.rel == null)?.href ?? null;
      return {
        title: text(feed.title),
        siteUrl: alt(feed.links),
        items: (feed.entries ?? []).map((entry) => {
          const links = entry.links as Array<{ href?: string; rel?: string }> | undefined;
          const categories = entry.categories as
            | Array<{ term?: string; label?: string }>
            | undefined;
          const media = entry.media as
            | { thumbnails?: Array<{ url?: string }>; contents?: Array<{ url?: string }> }
            | undefined;
          return {
            id: (entry.id as string) ?? alt(links) ?? "",
            url: alt(links),
            title: text(entry.title),
            contentHtml: text(entry.content) ?? text(entry.summary),
            summary: text(entry.summary),
            publishedAt: toDate(entry.published) ?? toDate(entry.updated),
            imageUrl: media?.thumbnails?.[0]?.url ?? media?.contents?.[0]?.url ?? null,
            tags: (categories ?? [])
              .map((c) => c.label ?? c.term)
              .filter((t): t is string => typeof t === "string"),
          };
        }),
      };
    }
    case "json": {
      const feed = result.feed as {
        title?: string;
        home_page_url?: string;
        items?: Array<Record<string, unknown>>;
      };
      return {
        title: feed.title ?? null,
        siteUrl: feed.home_page_url ?? null,
        items: (feed.items ?? []).map((item) => ({
          id: (item.id as string) ?? (item.url as string) ?? "",
          url: (item.url as string) ?? null,
          title: (item.title as string) ?? null,
          contentHtml: (item.content_html as string) ?? (item.content_text as string) ?? null,
          summary: (item.summary as string) ?? null,
          publishedAt: toDate(item.date_published),
          imageUrl: (item.image as string) ?? (item.banner_image as string) ?? null,
          tags: Array.isArray(item.tags) ? item.tags.filter((t) => typeof t === "string") : [],
        })),
      };
    }
  }
}
