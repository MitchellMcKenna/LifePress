import { describe, expect, it } from "vitest";
import { rssConnector } from "../src/rss/index.ts";
import type { ConnectionState, PollContext } from "../src/types.ts";

const RSS_FIXTURE = `<?xml version="1.0"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>Letterboxd Diary</title>
    <link>https://letterboxd.com/mitch/</link>
    <item>
      <title>Heat, 1995 - ★★★★★</title>
      <link>https://letterboxd.com/mitch/film/heat/</link>
      <guid isPermaLink="false">letterboxd-review-123</guid>
      <pubDate>Wed, 01 Jul 2026 20:00:00 +0000</pubDate>
      <description>&lt;p&gt;&lt;img src="https://a.ltrbxd.com/heat.jpg"/&gt;&lt;/p&gt; &lt;p&gt;Still perfect.&lt;/p&gt;</description>
      <category>film</category>
    </item>
  </channel>
</rss>`;

const ATOM_FIXTURE = `<?xml version="1.0"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>YouTube Channel</title>
  <link rel="alternate" href="https://www.youtube.com/channel/UC123"/>
  <entry>
    <id>yt:video:abc123</id>
    <title>My New Video</title>
    <link rel="alternate" href="https://www.youtube.com/watch?v=abc123"/>
    <published>2026-06-30T12:00:00+00:00</published>
    <updated>2026-06-30T12:00:00+00:00</updated>
  </entry>
</feed>`;

function pollCtx(state: Partial<ConnectionState>, response: Response): PollContext {
  return {
    connection: {
      id: "c1",
      userId: "u1",
      service: "rss",
      config: { feed_url: "https://example.com/feed.xml" },
      etag: null,
      lastModified: null,
      cursor: null,
      ...state,
    },
    getFreshToken: async () => null,
    fetch: (async () => response) as typeof fetch,
  };
}

describe("rss connector", () => {
  it("parses RSS 2.0 and normalizes to AS2 Article", async () => {
    const result = await rssConnector.poll(
      pollCtx({}, new Response(RSS_FIXTURE, { status: 200, headers: { etag: '"v1"' } })),
    );
    expect(result.entries).toHaveLength(1);
    expect(result.etag).toBe('"v1"');

    const item = rssConnector.normalize(result.entries[0]!, pollCtx({}, new Response()).connection);
    expect(item).toMatchObject({
      externalId: "letterboxd-review-123",
      verb: "posted",
      objectType: "Article",
      title: "Heat, 1995 - ★★★★★",
      url: "https://letterboxd.com/mitch/film/heat/",
      tags: ["film"],
    });
    expect(item?.as2).toMatchObject({ type: "Article", name: "Heat, 1995 - ★★★★★" });
    expect(item?.publishedAt.toISOString()).toBe("2026-07-01T20:00:00.000Z");
  });

  it("parses Atom (YouTube-shaped) entries", async () => {
    const result = await rssConnector.poll(
      pollCtx({}, new Response(ATOM_FIXTURE, { status: 200 })),
    );
    expect(result.entries).toHaveLength(1);
    const item = rssConnector.normalize(result.entries[0]!, pollCtx({}, new Response()).connection);
    expect(item).toMatchObject({
      externalId: "yt:video:abc123",
      objectType: "Article",
      url: "https://www.youtube.com/watch?v=abc123",
    });
  });

  it("returns notModified on 304 and sends conditional headers", async () => {
    let sentHeaders: Record<string, string> = {};
    const ctx: PollContext = {
      ...pollCtx({ etag: '"v1"', lastModified: "Wed, 01 Jul 2026 00:00:00 GMT" }, new Response()),
      fetch: (async (_url: unknown, init?: RequestInit) => {
        sentHeaders = Object.fromEntries(
          Object.entries((init?.headers ?? {}) as Record<string, string>),
        );
        return new Response(null, { status: 304 });
      }) as typeof fetch,
    };
    const result = await rssConnector.poll(ctx);
    expect(result.notModified).toBe(true);
    expect(sentHeaders["if-none-match"]).toBe('"v1"');
    expect(sentHeaders["if-modified-since"]).toContain("2026");
  });
});
