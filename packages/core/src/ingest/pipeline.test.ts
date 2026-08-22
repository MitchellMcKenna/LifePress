import { describe, expect, it } from "vitest";
import { type IngestContext, type IngestItem, runIngestPipeline } from "./pipeline.ts";

const baseItem: IngestItem = {
  externalId: "e1",
  verb: "posted",
  objectType: "Note",
  as2: { type: "Note", content: "hello" },
  publishedAt: new Date("2026-01-01T00:00:00Z"),
  bodyHtml: "<p>hello</p>",
  tags: ["One", "one", "  Two "],
};

const ctx = (filters: Record<string, unknown> = {}): IngestContext => ({
  userId: "u1",
  connectionId: "c1",
  service: "rss",
  filters,
});

describe("ingest pipeline", () => {
  it("strips dangerous html", async () => {
    const item = await runIngestPipeline(
      {
        ...baseItem,
        bodyHtml: '<p>ok</p><script>alert(1)</script><img src="https://x/y.png" onerror="p0wn()">',
        as2: { type: "Note", content: "<b>hi</b><script>alert(1)</script>" },
      },
      ctx(),
    );
    expect(item?.bodyHtml).not.toContain("script");
    expect(item?.bodyHtml).not.toContain("onerror");
    expect(item?.bodyHtml).toContain("<img");
    expect(item?.as2.content).toBe("<b>hi</b>");
  });

  it("drops items matching exclude_verbs filter", async () => {
    expect(await runIngestPipeline(baseItem, ctx({ exclude_verbs: ["posted"] }))).toBeNull();
    expect(await runIngestPipeline(baseItem, ctx({ exclude_verbs: ["starred"] }))).not.toBeNull();
  });

  it("drops items matching keyword blocklist", async () => {
    const item = { ...baseItem, title: "A SPONSORED post" };
    expect(await runIngestPipeline(item, ctx({ keyword_blocklist: ["sponsored"] }))).toBeNull();
  });

  it("keeps only titles matching title_regex", async () => {
    const keep = { ...baseItem, title: "Top 10 Most Pirated Movies of The Week" };
    const drop = { ...baseItem, title: "Nintendo Wipes Out 400+ Emulator Repos" };
    const filters = { title_regex: "Most (Pirated|Torrented) Movies" };
    expect(await runIngestPipeline(keep, ctx(filters))).not.toBeNull();
    expect(await runIngestPipeline(drop, ctx(filters))).toBeNull();
    // case-insensitive, and untitled items can never match a title filter
    expect(
      await runIngestPipeline({ ...keep, title: "most pirated movies" }, ctx(filters)),
    ).not.toBeNull();
    expect(await runIngestPipeline(baseItem, ctx(filters))).toBeNull();
  });

  it("fails open on an unparseable title_regex", async () => {
    const item = { ...baseItem, title: "anything" };
    expect(await runIngestPipeline(item, ctx({ title_regex: "([" }))).not.toBeNull();
  });

  it("extracts lead image from body html", async () => {
    const item = await runIngestPipeline(
      { ...baseItem, bodyHtml: '<p>x</p><img src="https://example.com/a.jpg">' },
      ctx(),
    );
    expect(item?.imageUrl).toBe("https://example.com/a.jpg");
  });

  it("dedupes and normalizes tags", async () => {
    const item = await runIngestPipeline(baseItem, ctx());
    expect(item?.tags).toEqual(["one", "two"]);
  });
});
