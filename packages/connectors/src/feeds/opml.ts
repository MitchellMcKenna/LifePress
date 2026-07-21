/**
 * OPML import/export: the interchange format every RSS reader speaks
 * (Feedly, feeder.co, NetNewsWire, ...). feedsmith behind a flat shape so
 * callers deal in feed rows, not the nested outline tree.
 */
import { generateOpml, parseOpml } from "feedsmith";

export interface OpmlFeed {
  /** Feed display title (falls back to the outline text) */
  title: string | null;
  /** The feed URL to poll — always http(s), always present */
  xmlUrl: string;
  /** The human-facing site URL, when the export includes it */
  htmlUrl: string | null;
  /** Parent folder name, when the feed was filed under one */
  category: string | null;
}

interface OutlineLike {
  text?: string;
  title?: string;
  type?: string;
  xmlUrl?: string;
  htmlUrl?: string;
  outlines?: OutlineLike[];
}

/**
 * Flatten an OPML document into feed rows. Folders (outlines with children but
 * no xmlUrl) become the `category` of the feeds nested under them; deeper
 * nesting keeps the nearest folder. Non-http(s) and duplicate feeds are dropped.
 */
export function parseOpmlFeeds(text: string): OpmlFeed[] {
  const doc = parseOpml(text) as { body?: { outlines?: OutlineLike[] } };
  const feeds: OpmlFeed[] = [];
  const seen = new Set<string>();

  const walk = (outlines: OutlineLike[] | undefined, category: string | null): void => {
    for (const outline of outlines ?? []) {
      const raw = outline.xmlUrl?.trim();
      if (raw) {
        let href: string;
        try {
          const url = new URL(raw);
          if (url.protocol !== "http:" && url.protocol !== "https:") continue;
          href = url.href;
        } catch {
          continue;
        }
        if (seen.has(href)) continue;
        seen.add(href);
        feeds.push({
          title: outline.title?.trim() || outline.text?.trim() || null,
          xmlUrl: href,
          htmlUrl: outline.htmlUrl?.trim() || null,
          category,
        });
        continue;
      }
      // No feed URL ⇒ this is a folder; recurse with its label as the category
      const label = outline.text?.trim() || outline.title?.trim() || "";
      walk(outline.outlines, label || category);
    }
  };
  walk(doc.body?.outlines, null);
  return feeds;
}

/**
 * Build an OPML document from feed rows, grouping by `category` into folders
 * (uncategorized feeds sit at the root). Round-trips with {@link parseOpmlFeeds}.
 */
export function buildOpml(
  feeds: OpmlFeed[],
  opts: { title?: string; dateCreated?: Date } = {},
): string {
  const feedOutline = (feed: OpmlFeed): OutlineLike => ({
    text: feed.title ?? feed.xmlUrl,
    ...(feed.title ? { title: feed.title } : {}),
    type: "rss",
    xmlUrl: feed.xmlUrl,
    ...(feed.htmlUrl ? { htmlUrl: feed.htmlUrl } : {}),
  });

  const rootOutlines: OutlineLike[] = [];
  const folders = new Map<string, OutlineLike>();
  for (const feed of feeds) {
    if (!feed.category) {
      rootOutlines.push(feedOutline(feed));
      continue;
    }
    let folder = folders.get(feed.category);
    if (!folder) {
      folder = { text: feed.category, title: feed.category, outlines: [] };
      folders.set(feed.category, folder);
      rootOutlines.push(folder);
    }
    folder.outlines?.push(feedOutline(feed));
  }

  const doc = {
    head: {
      title: opts.title ?? "LifePress subscriptions",
      ...(opts.dateCreated ? { dateCreated: opts.dateCreated } : {}),
    },
    body: { outlines: rootOutlines },
    // biome-ignore lint/suspicious/noExplicitAny: feedsmith's generic Outline type is over-constrained for our flat shape
  } as any;
  return generateOpml(doc);
}
