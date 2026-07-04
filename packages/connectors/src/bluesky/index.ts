/**
 * Bluesky connector: a user's posts via the public AppView API — no auth
 * required. Config: handle (e.g. "mitch.bsky.social" or a custom domain).
 */
import { z } from "zod";
import type { Connector, NormalizedItem, RawEntry } from "../types.ts";

const configSchema = z.object({
  handle: z.string().min(3),
});

const APPVIEW = "https://public.api.bsky.app";

interface BskyFeedItem {
  post: {
    uri: string; // at://did/app.bsky.feed.post/rkey
    cid: string;
    author: { did: string; handle: string };
    record: {
      text: string;
      createdAt: string;
      embed?: unknown;
    };
    embed?: {
      $type?: string;
      images?: Array<{ fullsize?: string; thumb?: string; alt?: string }>;
      external?: { uri?: string; title?: string; thumb?: string };
    };
  };
  reason?: unknown; // present on reposts
  reply?: unknown;
}

function postUrl(post: BskyFeedItem["post"]): string {
  const rkey = post.uri.split("/").pop() ?? "";
  return `https://bsky.app/profile/${post.author.handle}/post/${rkey}`;
}

export const blueskyConnector: Connector = {
  service: "bluesky",
  displayName: "Bluesky",
  auth: "none",
  configSchema,

  async poll(ctx) {
    const { handle } = configSchema.parse(ctx.connection.config);
    const params = new URLSearchParams({
      actor: handle,
      limit: "50",
      filter: "posts_no_replies",
    });
    const res = await ctx.fetch(`${APPVIEW}/xrpc/app.bsky.feed.getAuthorFeed?${params}`, {
      headers: { "user-agent": "LifePress/2.0 (+https://lifepress.me)" },
    });
    if (!res.ok) throw new Error(`Bluesky author feed fetch failed: HTTP ${res.status}`);
    const body = (await res.json()) as { feed: BskyFeedItem[] };

    const lastSeen = typeof ctx.connection.cursor === "string" ? ctx.connection.cursor : null;
    const fresh: BskyFeedItem[] = [];
    for (const item of body.feed) {
      if (item.reason) continue; // skip reposts
      if (lastSeen && item.post.record.createdAt <= lastSeen) continue;
      fresh.push(item);
    }
    const newest = body.feed
      .filter((i) => !i.reason)
      .map((i) => i.post.record.createdAt)
      .sort()
      .pop();

    return {
      entries: fresh.map((item) => ({ id: item.post.uri, data: item })),
      cursor: newest ?? lastSeen,
    };
  },

  normalize(entry: RawEntry): NormalizedItem | null {
    const item = entry.data as BskyFeedItem;
    const { post } = item;
    const publishedAt = new Date(post.record.createdAt);
    const url = postUrl(post);
    const image = post.embed?.images?.[0];
    const text = post.record.text;

    return {
      externalId: post.uri,
      verb: "posted",
      objectType: "Note",
      as2: {
        "@context": "https://www.w3.org/ns/activitystreams",
        type: "Note",
        content: text,
        url,
        published: publishedAt.toISOString(),
        ...(image?.fullsize ? { image: { type: "Image", url: image.fullsize } } : {}),
        "lifepress:service": "bluesky",
        "lifepress:raw": { uri: post.uri, cid: post.cid, handle: post.author.handle },
      },
      publishedAt,
      title: null,
      bodyHtml: text ? `<p>${text.replace(/</g, "&lt;").replace(/\n/g, "<br>")}</p>` : null,
      url,
      imageUrl: image?.thumb ?? image?.fullsize ?? null,
      tags: [],
    };
  },
};
