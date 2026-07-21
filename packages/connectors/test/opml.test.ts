import { describe, expect, it } from "vitest";
import { buildOpml, parseOpmlFeeds } from "../src/feeds/opml.ts";

// Feedly's real export shape: feeds nested under folder outlines.
const FEEDLY_FIXTURE = `<?xml version="1.0" encoding="UTF-8"?>
<opml version="1.0">
  <head><title>Mitch subscriptions in feedly Cloud</title></head>
  <body>
    <outline text="Tech" title="Tech">
      <outline type="rss" text="Hacker News" title="Hacker News" xmlUrl="https://hnrss.org/frontpage" htmlUrl="https://news.ycombinator.com/"/>
      <outline type="rss" text="Simon Willison" title="Simon Willison" xmlUrl="https://simonwillison.net/atom/everything/" htmlUrl="https://simonwillison.net/"/>
    </outline>
    <outline type="rss" text="A Root Blog" title="A Root Blog" xmlUrl="https://example.com/feed.xml" htmlUrl="https://example.com/"/>
  </body>
</opml>`;

// feeder.co export: same structure, plus a duplicate and a junk (mailto) outline.
const FEEDER_FIXTURE = `<?xml version="1.0" encoding="UTF-8"?>
<opml version="1.0">
  <head><title>Feeder</title></head>
  <body>
    <outline title="News" text="News">
      <outline type="rss" text="The Verge" title="The Verge" xmlUrl="https://www.theverge.com/rss/index.xml" htmlUrl="https://www.theverge.com/"/>
      <outline type="rss" text="The Verge (dup)" title="The Verge (dup)" xmlUrl="https://www.theverge.com/rss/index.xml"/>
    </outline>
    <outline type="rss" text="Bad Link" xmlUrl="mailto:someone@example.com"/>
    <outline type="rss" text="No URL folderish"/>
  </body>
</opml>`;

describe("parseOpmlFeeds", () => {
  it("flattens folders into categories (Feedly)", () => {
    const feeds = parseOpmlFeeds(FEEDLY_FIXTURE);
    expect(feeds).toEqual([
      {
        title: "Hacker News",
        xmlUrl: "https://hnrss.org/frontpage",
        htmlUrl: "https://news.ycombinator.com/",
        category: "Tech",
      },
      {
        title: "Simon Willison",
        xmlUrl: "https://simonwillison.net/atom/everything/",
        htmlUrl: "https://simonwillison.net/",
        category: "Tech",
      },
      {
        title: "A Root Blog",
        xmlUrl: "https://example.com/feed.xml",
        htmlUrl: "https://example.com/",
        category: null,
      },
    ]);
  });

  it("dedups repeated feed URLs and drops non-http(s) outlines (feeder.co)", () => {
    const feeds = parseOpmlFeeds(FEEDER_FIXTURE);
    expect(feeds).toHaveLength(1);
    expect(feeds[0]).toMatchObject({
      title: "The Verge",
      xmlUrl: "https://www.theverge.com/rss/index.xml",
      category: "News",
    });
  });

  it("returns [] for a valid OPML with no feeds", () => {
    const empty = `<?xml version="1.0"?>
<opml version="2.0"><head><title>Empty</title></head><body></body></opml>`;
    expect(parseOpmlFeeds(empty)).toEqual([]);
  });
});

describe("buildOpml", () => {
  it("round-trips through parseOpmlFeeds", () => {
    const original = parseOpmlFeeds(FEEDLY_FIXTURE);
    const xml = buildOpml(original, { title: "LifePress subscriptions" });
    expect(parseOpmlFeeds(xml)).toEqual(original);
  });

  it("groups categorized feeds into folders and leaves the rest at root", () => {
    const xml = buildOpml([
      { title: "A", xmlUrl: "https://a.example/feed", htmlUrl: null, category: "Reader" },
      { title: "B", xmlUrl: "https://b.example/feed", htmlUrl: null, category: null },
    ]);
    expect(xml).toContain('xmlUrl="https://a.example/feed"');
    expect(xml).toContain('text="Reader"');
    // The uncategorized feed's title still shows up
    expect(xml).toContain('xmlUrl="https://b.example/feed"');
  });
});
