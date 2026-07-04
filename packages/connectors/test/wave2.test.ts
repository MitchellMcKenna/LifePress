import { describe, expect, it } from "vitest";
import { hackernewsConnector } from "../src/hackernews/index.ts";
import { redditConnector } from "../src/reddit/index.ts";
import type { ConnectionState, PollContext } from "../src/types.ts";
import { youtubeConnector } from "../src/youtube/index.ts";

function conn(
  service: string,
  config: Record<string, unknown>,
  cursor: unknown = null,
): ConnectionState {
  return { id: "c1", userId: "u1", service, config, etag: null, lastModified: null, cursor };
}

function ctx(
  connection: ConnectionState,
  responses: Response[],
  token: string | null = "tok",
): PollContext {
  let call = 0;
  return {
    connection,
    getFreshToken: async () => token,
    fetch: (async () => responses[call++] ?? new Response(null, { status: 500 })) as typeof fetch,
  };
}

const HN_RSS = `<?xml version="1.0"?><rss version="2.0"><channel><title>favs</title><link>https://news.ycombinator.com</link>
<item><title>Show HN: LifePress</title><link>https://example.com/lifepress</link><guid isPermaLink="false">hn-45001</guid><pubDate>Thu, 02 Jul 2026 12:00:00 +0000</pubDate></item>
</channel></rss>`;

describe("hackernews connector", () => {
  it("polls hnrss favorites and normalizes to favorited/Page", async () => {
    const c = conn("hackernews", { username: "mitch" });
    const result = await hackernewsConnector.poll(ctx(c, [new Response(HN_RSS)], null));
    expect(result.entries).toHaveLength(1);
    const item = hackernewsConnector.normalize(result.entries[0]!, c);
    expect(item).toMatchObject({
      verb: "favorited",
      objectType: "Page",
      title: "Show HN: LifePress",
      url: "https://example.com/lifepress",
    });
  });
});

const REDDIT_UPVOTED = {
  data: {
    children: [
      {
        kind: "t3",
        data: {
          id: "abc",
          name: "t3_abc",
          created_utc: 1783036800,
          permalink: "/r/selfhosted/comments/abc/lifepress/",
          subreddit: "selfhosted",
          title: "LifePress: self-hosted lifestream",
          url: "https://github.com/mitchellmckenna/LifePress",
        },
      },
    ],
  },
};
const REDDIT_COMMENTS = {
  data: {
    children: [
      {
        kind: "t1",
        data: {
          id: "xyz",
          name: "t1_xyz",
          created_utc: 1783040400,
          subreddit: "selfhosted",
          body_html: "&lt;div&gt;&lt;p&gt;Nice project!&lt;/p&gt;&lt;/div&gt;",
          link_title: "LifePress: self-hosted lifestream",
          link_permalink: "https://reddit.com/r/selfhosted/comments/abc/lifepress/",
        },
      },
    ],
  },
};

describe("reddit connector", () => {
  it("resolves username, polls both streams, sets per-stream cursors", async () => {
    const c = conn("reddit", {});
    const result = await redditConnector.poll(
      ctx(c, [
        new Response(JSON.stringify({ name: "mitchmck" })),
        new Response(JSON.stringify(REDDIT_UPVOTED)),
        new Response(JSON.stringify(REDDIT_COMMENTS)),
      ]),
    );
    expect(result.entries.map((e) => e.id).sort()).toEqual(["comment-t1_xyz", "upvoted-t3_abc"]);
    expect(result.cursor).toEqual({ upvoted: 1783036800, comments: 1783040400 });
    expect(result.configPatch).toEqual({ username: "mitchmck" });
  });

  it("normalizes upvote to Page and comment to Note with decoded html", () => {
    const c = conn("reddit", { username: "mitchmck" });
    const up = redditConnector.normalize(
      { id: "upvoted-t3_abc", data: { stream: "upvoted", thing: REDDIT_UPVOTED.data.children[0] } },
      c,
    );
    expect(up).toMatchObject({ verb: "upvoted", tags: ["selfhosted"] });
    const cm = redditConnector.normalize(
      {
        id: "comment-t1_xyz",
        data: { stream: "comments", thing: REDDIT_COMMENTS.data.children[0] },
      },
      c,
    );
    expect(cm?.verb).toBe("commented");
    expect(cm?.bodyHtml).toContain("<p>Nice project!</p>");
  });
});

const YT_CHANNELS = {
  items: [{ contentDetails: { relatedPlaylists: { likes: "LL", favorites: "FLxyz" } } }],
};
const YT_LIKES = {
  items: [
    {
      id: "pli1",
      snippet: {
        publishedAt: "2026-07-03T10:00:00Z",
        title: "Fedify in 10 minutes",
        thumbnails: { medium: { url: "https://i.ytimg.com/vi/v1/mq.jpg" } },
        resourceId: { videoId: "v1" },
        videoOwnerChannelTitle: "Fedify",
      },
    },
  ],
};

describe("youtube connector", () => {
  it("resolves playlists, polls likes + favorites, patches config", async () => {
    const c = conn("youtube", {});
    const result = await youtubeConnector.poll(
      ctx(c, [
        new Response(JSON.stringify(YT_CHANNELS)),
        new Response(JSON.stringify(YT_LIKES)), // likes playlist
        new Response(JSON.stringify({ items: [] })), // favorites playlist empty
      ]),
    );
    expect(result.entries.map((e) => e.id)).toEqual(["likes-v1"]);
    expect(result.configPatch).toEqual({ likes_playlist: "LL", favorites_playlist: "FLxyz" });
    const item = youtubeConnector.normalize(result.entries[0]!, c);
    expect(item).toMatchObject({
      verb: "liked",
      objectType: "Video",
      url: "https://www.youtube.com/watch?v=v1",
      title: "Liked: Fedify in 10 minutes — Fedify",
      imageUrl: "https://i.ytimg.com/vi/v1/mq.jpg",
    });
  });

  it("skips already-seen items via per-stream cursor", async () => {
    const c = conn(
      "youtube",
      { likes_playlist: "LL", favorites_playlist: "FLxyz" },
      { likes: "2026-07-03T10:00:00Z" },
    );
    const result = await youtubeConnector.poll(
      ctx(c, [new Response(JSON.stringify(YT_LIKES)), new Response(JSON.stringify({ items: [] }))]),
    );
    expect(result.entries).toHaveLength(0);
  });
});
