import { describe, expect, it } from "vitest";
import { blueskyConnector } from "../src/bluesky/index.ts";
import { mastodonConnector } from "../src/mastodon/index.ts";
import type { ConnectionState, PollContext } from "../src/types.ts";

function conn(service: string, config: Record<string, unknown>): ConnectionState {
  return { id: "c1", userId: "u1", service, config, etag: null, lastModified: null, cursor: null };
}

function ctx(connection: ConnectionState, responses: Response[]): PollContext {
  let call = 0;
  return {
    connection,
    getFreshToken: async () => null,
    fetch: (async () => responses[call++] ?? new Response(null, { status: 500 })) as typeof fetch,
  };
}

const STATUSES = [
  {
    id: "222",
    created_at: "2026-07-02T10:00:00Z",
    url: "https://mastodon.social/@mitch/222",
    content: "<p>Hello <b>fediverse</b></p>",
    visibility: "public",
    sensitive: false,
    spoiler_text: "",
    reblog: null,
    media_attachments: [{ type: "image", url: "https://files.mastodon/img.png" }],
    tags: [{ name: "intro" }],
  },
  {
    id: "221",
    created_at: "2026-07-01T10:00:00Z",
    url: "https://mastodon.social/@mitch/221",
    content: "<p>boost</p>",
    visibility: "public",
    sensitive: false,
    spoiler_text: "",
    reblog: { id: "x" }, // must be skipped
    media_attachments: [],
    tags: [],
  },
];

describe("mastodon connector", () => {
  it("resolves account id once, filters reblogs, patches config", async () => {
    const c = conn("mastodon", { instance: "mastodon.social", handle: "mitch" });
    const result = await mastodonConnector.poll(
      ctx(c, [
        new Response(JSON.stringify({ id: "12345" })),
        new Response(JSON.stringify(STATUSES)),
      ]),
    );
    expect(result.entries.map((e) => e.id)).toEqual(["222"]);
    expect(result.cursor).toBe("222");
    expect(result.configPatch).toEqual({ account_id: "12345" });
  });

  it("normalizes a status to Note with tags and image", () => {
    const c = conn("mastodon", { instance: "mastodon.social", handle: "mitch" });
    const item = mastodonConnector.normalize({ id: "222", data: STATUSES[0] }, c);
    expect(item).toMatchObject({
      externalId: "222",
      verb: "posted",
      objectType: "Note",
      url: "https://mastodon.social/@mitch/222",
      tags: ["intro"],
    });
    expect(item?.bodyHtml).toContain("fediverse");
  });
});

const BSKY_FEED = {
  feed: [
    {
      post: {
        uri: "at://did:plc:abc/app.bsky.feed.post/3xyz",
        cid: "bafy1",
        author: { did: "did:plc:abc", handle: "mitch.bsky.social" },
        record: { text: "gm internet", createdAt: "2026-07-02T08:00:00Z" },
        embed: {
          images: [{ fullsize: "https://cdn.bsky/full.jpg", thumb: "https://cdn.bsky/t.jpg" }],
        },
      },
    },
    {
      post: {
        uri: "at://did:plc:abc/app.bsky.feed.post/3old",
        cid: "bafy2",
        author: { did: "did:plc:abc", handle: "mitch.bsky.social" },
        record: { text: "old post", createdAt: "2026-06-01T08:00:00Z" },
      },
      reason: { $type: "app.bsky.feed.defs#reasonRepost" }, // repost — skipped
    },
  ],
};

describe("bluesky connector", () => {
  it("fetches author feed, skips reposts, tracks createdAt cursor", async () => {
    const c = conn("bluesky", { handle: "mitch.bsky.social" });
    const result = await blueskyConnector.poll(ctx(c, [new Response(JSON.stringify(BSKY_FEED))]));
    expect(result.entries).toHaveLength(1);
    expect(result.cursor).toBe("2026-07-02T08:00:00Z");
  });

  it("skips already-seen posts via cursor", async () => {
    const c = {
      ...conn("bluesky", { handle: "mitch.bsky.social" }),
      cursor: "2026-07-02T08:00:00Z",
    };
    const result = await blueskyConnector.poll(ctx(c, [new Response(JSON.stringify(BSKY_FEED))]));
    expect(result.entries).toHaveLength(0);
  });

  it("normalizes a post with bsky.app permalink", () => {
    const c = conn("bluesky", { handle: "mitch.bsky.social" });
    const item = blueskyConnector.normalize(
      { id: BSKY_FEED.feed[0]?.post.uri ?? "", data: BSKY_FEED.feed[0] },
      c,
    );
    expect(item).toMatchObject({
      verb: "posted",
      objectType: "Note",
      url: "https://bsky.app/profile/mitch.bsky.social/post/3xyz",
      imageUrl: "https://cdn.bsky/t.jpg",
    });
  });
});
