/**
 * Hacker News favorites connector — a thin wrapper over hnrss.org (favorites
 * are public on HN profiles). Zero auth; config is just the HN username.
 */
import { z } from "zod";
import { parseFeedText } from "../feeds/parse.ts";
import type { Connector, NormalizedItem, RawEntry } from "../types.ts";

const configSchema = z.object({
  username: z.string().min(2),
});

export const hackernewsConnector: Connector = {
  service: "hackernews",
  displayName: "Hacker News (favorites)",
  auth: "none",
  configSchema,
  setup: {
    fields: [{ key: "username", label: "HN username", placeholder: "pg", required: true }],
    help: "Your Hacker News username. Imports the stories you've favorited (your favorites are public). No token needed.",
  },

  async poll(ctx) {
    const { username } = configSchema.parse(ctx.connection.config);
    const headers: Record<string, string> = {
      "user-agent": "LifePress/2.0 (+https://lifepress.me)",
    };
    if (ctx.connection.etag) headers["if-none-match"] = ctx.connection.etag;
    if (ctx.connection.lastModified) headers["if-modified-since"] = ctx.connection.lastModified;

    const res = await ctx.fetch(
      `https://hnrss.org/favorites?id=${encodeURIComponent(username)}&count=50`,
      { headers },
    );
    if (res.status === 304) return { entries: [], notModified: true };
    if (!res.ok) throw new Error(`hnrss fetch failed: HTTP ${res.status} for ${username}`);

    const feed = parseFeedText(await res.text());
    return {
      entries: feed.items.map((item) => ({ id: item.id, data: item })),
      etag: res.headers.get("etag"),
      lastModified: res.headers.get("last-modified"),
    };
  },

  normalize(entry: RawEntry): NormalizedItem | null {
    const item = entry.data as import("../feeds/parse.ts").ParsedFeedItem;
    if (!item.id || !item.title) return null;
    const publishedAt = item.publishedAt ?? new Date();
    // hnrss description contains the HN comments link; item.url is the story link
    return {
      externalId: item.id,
      verb: "favorited",
      objectType: "Page",
      as2: {
        "@context": "https://www.w3.org/ns/activitystreams",
        type: "Page",
        name: item.title,
        url: item.url,
        published: publishedAt.toISOString(),
        "lifepress:service": "hackernews",
        "lifepress:verb": "favorited",
        "lifepress:raw": { guid: item.id },
      },
      publishedAt,
      title: item.title,
      summaryHtml: null,
      url: item.url,
      tags: [],
    };
  },
};
