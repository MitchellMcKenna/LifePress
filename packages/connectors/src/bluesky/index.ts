/**
 * Bluesky connector: a user's posts via the public AppView API — no auth
 * required. Config: handle (e.g. "mitch.bsky.social" or a custom domain).
 */
import { z } from "zod";
import { renderForLimit } from "../crosspost.ts";
import type { Connector, NormalizedItem, PublishResult, RawEntry } from "../types.ts";

const configSchema = z.object({
  handle: z.string().min(3),
  /** 'user' (default: your public posts → timeline) | 'home' (your Following feed → reader) */
  feed: z.enum(["user", "home"]).optional(),
});

const APPVIEW = "https://public.api.bsky.app";
const PDS = "https://bsky.social";

/** Byte-offset facet so the trailing canonical link is clickable. */
function linkFacets(text: string, url: string) {
  const idx = text.lastIndexOf(url);
  if (idx < 0) return [];
  const enc = new TextEncoder();
  const byteStart = enc.encode(text.slice(0, idx)).length;
  return [
    {
      index: { byteStart, byteEnd: byteStart + enc.encode(url).length },
      features: [{ $type: "app.bsky.richtext.facet#link", uri: url }],
    },
  ];
}

interface BskyFeedItem {
  post: {
    uri: string; // at://did/app.bsky.feed.post/rkey
    cid: string;
    author: { did: string; handle: string; displayName?: string; avatar?: string };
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
  reason?: {
    $type?: string;
    by?: { handle?: string; displayName?: string };
  } | null; // present on reposts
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
  setup: {
    fields: [
      { key: "handle", label: "Handle", placeholder: "yourname.bsky.social", required: true },
      {
        key: "accessToken",
        label: "App password (optional — enables crossposting)",
        placeholder: "xxxx-xxxx-xxxx-xxxx",
        secret: true,
      },
    ],
    help: [
      "Publishing your public posts to your timeline needs no credential — just your handle.",
      "An app password unlocks CROSSPOSTING and the READER (your Following feed in LifePress):",
      "Settings → Privacy and security → App passwords → Add app password.",
      "Use the app password (not your main password) in the field above.",
    ].join("\n"),
    helpUrl: "https://bsky.app/settings/app-passwords",
  },

  async poll(ctx) {
    const config = configSchema.parse(ctx.connection.config);
    const { handle } = config;
    const ua = { "user-agent": "LifePress/2.0 (+https://lifepress.me)" };

    if (config.feed === "home") {
      // Reader mode: the authenticated Following timeline (app password session)
      const appPassword = await ctx.getFreshToken();
      if (!appPassword) throw new Error("Bluesky home feed needs an app password");
      const sessionRes = await ctx.fetch(`${PDS}/xrpc/com.atproto.server.createSession`, {
        method: "POST",
        headers: { ...ua, "content-type": "application/json" },
        body: JSON.stringify({ identifier: handle, password: appPassword }),
      });
      if (!sessionRes.ok) throw new Error(`Bluesky login failed: HTTP ${sessionRes.status}`);
      const session = (await sessionRes.json()) as { accessJwt: string };
      const res = await ctx.fetch(`${PDS}/xrpc/app.bsky.feed.getTimeline?limit=50`, {
        headers: { ...ua, authorization: `Bearer ${session.accessJwt}` },
      });
      if (!res.ok) throw new Error(`Bluesky home timeline fetch failed: HTTP ${res.status}`);
      const body = (await res.json()) as { feed: BskyFeedItem[] };
      const lastSeen = typeof ctx.connection.cursor === "string" ? ctx.connection.cursor : null;
      const fresh = body.feed.filter(
        (item) => !item.reply && (!lastSeen || item.post.record.createdAt > lastSeen),
      );
      const newest = body.feed
        .map((i) => i.post.record.createdAt)
        .sort()
        .pop();
      return {
        entries: fresh.map((item) => ({ id: item.post.uri, data: item })),
        cursor: newest ?? lastSeen,
      };
    }

    const params = new URLSearchParams({
      actor: handle,
      limit: "50",
      filter: "posts_no_replies",
    });
    const res = await ctx.fetch(`${APPVIEW}/xrpc/app.bsky.feed.getAuthorFeed?${params}`, {
      headers: ua,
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

  normalize(entry: RawEntry, connection): NormalizedItem | null {
    const item = entry.data as BskyFeedItem;
    const { post } = item;
    const publishedAt = new Date(post.record.createdAt);
    const url = postUrl(post);
    const image = post.embed?.images?.[0];
    const text = post.record.text;
    const config = connection.config as { feed?: string };

    if (config.feed === "home") {
      const record = post.record as { reply?: { root?: { uri: string; cid: string } } };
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
          "lifepress:service": "bluesky",
          "lifepress:raw": { uri: post.uri, cid: post.cid },
        },
        publishedAt,
        title: null,
        bodyHtml: text ? `<p>${text.replace(/</g, "&lt;").replace(/\n/g, "<br>")}</p>` : null,
        url,
        imageUrl: image?.thumb ?? image?.fullsize ?? null,
        tags: [],
        author: {
          name: post.author.displayName || post.author.handle,
          handle: `@${post.author.handle}`,
          url: `https://bsky.app/profile/${post.author.handle}`,
          avatarUrl: post.author.avatar ?? null,
        },
        boostedBy: item.reason?.by
          ? {
              name: item.reason.by.displayName || item.reason.by.handle || null,
              handle: item.reason.by.handle ? `@${item.reason.by.handle}` : null,
              url: item.reason.by.handle
                ? `https://bsky.app/profile/${item.reason.by.handle}`
                : null,
            }
          : null,
        interact: {
          service: "bluesky",
          uri: post.uri,
          cid: post.cid,
          root: record.reply?.root ?? { uri: post.uri, cid: post.cid },
        },
      };
    }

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

  /**
   * POSSE to Bluesky. The connection's stored credential is an app password;
   * a session is created per publish (fine at personal scale).
   */
  async publish(ctx, post): Promise<PublishResult> {
    const { handle } = configSchema.parse(ctx.connection.config);
    const appPassword = await ctx.getFreshToken();
    if (!appPassword) throw new Error("Bluesky connection has no app password for crossposting");

    const sessionRes = await ctx.fetch(`${PDS}/xrpc/com.atproto.server.createSession`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ identifier: handle, password: appPassword }),
    });
    if (!sessionRes.ok) throw new Error(`Bluesky session failed: HTTP ${sessionRes.status}`);
    const session = (await sessionRes.json()) as { accessJwt: string; did: string };
    const auth = { authorization: `Bearer ${session.accessJwt}` };

    const images: Array<{ alt: string; image: unknown }> = [];
    for (const img of post.images.slice(0, 4)) {
      const src = await ctx.fetch(img.url);
      if (!src.ok) continue;
      const bytes = await src.arrayBuffer();
      const upload = await ctx.fetch(`${PDS}/xrpc/com.atproto.repo.uploadBlob`, {
        method: "POST",
        headers: { ...auth, "content-type": src.headers.get("content-type") ?? "image/webp" },
        body: bytes,
      });
      if (!upload.ok) throw new Error(`Bluesky blob upload failed: HTTP ${upload.status}`);
      images.push({
        alt: img.alt ?? "",
        image: ((await upload.json()) as { blob: unknown }).blob,
      });
    }

    const { text, linked } = renderForLimit(post, 300);
    const record: Record<string, unknown> = {
      $type: "app.bsky.feed.post",
      text,
      createdAt: new Date().toISOString(),
      ...(linked ? { facets: linkFacets(text, post.canonicalUrl) } : {}),
      ...(images.length ? { embed: { $type: "app.bsky.embed.images", images } } : {}),
    };
    const createRes = await ctx.fetch(`${PDS}/xrpc/com.atproto.repo.createRecord`, {
      method: "POST",
      headers: { ...auth, "content-type": "application/json" },
      body: JSON.stringify({
        repo: session.did,
        collection: "app.bsky.feed.post",
        record,
      }),
    });
    if (!createRes.ok) throw new Error(`Bluesky post failed: HTTP ${createRes.status}`);
    const created = (await createRes.json()) as { uri: string };
    const rkey = created.uri.split("/").pop() ?? "";
    return { url: `https://bsky.app/profile/${handle}/post/${rkey}`, externalId: created.uri };
  },
};
