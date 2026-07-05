/**
 * The universal fallback connector: any RSS/Atom/RDF/JSON feed.
 * Letterboxd, YouTube channels, blogs — all work here with zero API keys.
 */
import { z } from "zod";
import { parseFeedText } from "../feeds/parse.ts";
import type { Connector, NormalizedItem, RawEntry } from "../types.ts";

const configSchema = z.object({
  feed_url: z.url(),
});

export const rssConnector: Connector = {
  service: "rss",
  displayName: "RSS / Atom / JSON Feed",
  auth: "none",
  configSchema,
  setup: {
    fields: [
      {
        key: "feed_url",
        label: "Feed URL",
        placeholder: "https://example.com/feed.xml",
        required: true,
      },
    ],
    help: [
      "Paste any RSS, Atom, RDF, or JSON Feed URL. Works with zero setup.",
      "Handy feeds: a blog's /feed, a YouTube channel, Letterboxd (/username/rss/),",
      "Reddit (reddit.com/user/you/submitted.rss), Hacker News favorites via hnrss.org.",
    ].join("\n"),
  },

  async poll(ctx) {
    const { feed_url } = configSchema.parse(ctx.connection.config);
    const headers: Record<string, string> = {
      "user-agent": "LifePress/2.0 (+https://lifepress.me)",
      accept:
        "application/rss+xml, application/atom+xml, application/feed+json, application/xml, text/xml, application/json;q=0.9, */*;q=0.8",
    };
    if (ctx.connection.etag) headers["if-none-match"] = ctx.connection.etag;
    if (ctx.connection.lastModified) headers["if-modified-since"] = ctx.connection.lastModified;

    const res = await ctx.fetch(feed_url, { headers, redirect: "follow" });
    if (res.status === 304) return { entries: [], notModified: true };
    if (!res.ok) throw new Error(`Feed fetch failed: HTTP ${res.status} for ${feed_url}`);

    const body = await res.text();
    const feed = parseFeedText(body);

    return {
      entries: feed.items.map((item) => ({ id: item.id, data: item })),
      etag: res.headers.get("etag"),
      lastModified: res.headers.get("last-modified"),
    };
  },

  normalize(entry: RawEntry): NormalizedItem | null {
    const item = entry.data as import("../feeds/parse.ts").ParsedFeedItem;
    if (!item.id) return null;
    const publishedAt = item.publishedAt ?? new Date();
    const hasTitle = !!item.title?.trim();
    // Titled entries are articles/pages; untitled are notes (microblog-style feeds)
    const objectType = hasTitle ? "Article" : "Note";

    const as2: Record<string, unknown> = {
      "@context": "https://www.w3.org/ns/activitystreams",
      type: objectType,
      ...(hasTitle ? { name: item.title } : {}),
      content: item.contentHtml ?? item.summary ?? "",
      url: item.url,
      published: publishedAt.toISOString(),
      ...(item.imageUrl ? { image: { type: "Image", url: item.imageUrl } } : {}),
      ...(item.tags.length ? { tag: item.tags.map((t) => ({ type: "Hashtag", name: t })) } : {}),
      "lifepress:service": "rss",
      "lifepress:raw": { guid: item.id },
    };

    return {
      externalId: item.id,
      verb: "posted",
      objectType,
      as2,
      publishedAt,
      title: item.title,
      summaryHtml: item.summary,
      bodyHtml: item.contentHtml,
      url: item.url,
      imageUrl: item.imageUrl,
      tags: item.tags,
    };
  },
};
