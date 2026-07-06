import { describe, expect, it } from "vitest";
import { fallbackService, firstImage, mapV1Row, serviceFor } from "../src/import/v1-map.ts";

const base = {
  id: 42,
  date: 1717200000, // 2024-06-01T00:00:00Z
  title: "Hello world",
  content: "<p>a note</p>",
  permalink: "https://example.com/42",
  feed_domain: "twitter.com",
};

describe("mapV1Row", () => {
  it("maps a known domain to service/verb/objectType with v1 external id", () => {
    const item = mapV1Row(base);
    expect(item).toMatchObject({
      externalId: "v1:42",
      verb: "posted",
      objectType: "Note",
      title: "Hello world",
      url: "https://example.com/42",
    });
    expect(item?.publishedAt.toISOString()).toBe("2024-06-01T00:00:00.000Z");
    expect(item?.as2).toMatchObject({
      type: "Note",
      "lifepress:importedFrom": "lifepress-v1",
      "lifepress:v1Id": 42,
      "lifepress:service": "twitter",
    });
  });

  it("maps foursquare to a swarm check-in", () => {
    const item = mapV1Row({ ...base, feed_domain: "foursquare.com" });
    expect(item).toMatchObject({ verb: "checked-in" });
    expect(item?.as2["lifepress:service"]).toBe("swarm");
  });

  it("maps photo services to verb photo + Image and lifts a lead image", () => {
    const item = mapV1Row({
      ...base,
      feed_domain: "instagram.com",
      title: null,
      content: '<p>caption</p><img src="https://ig.example/p.jpg" alt="">',
    });
    expect(item).toMatchObject({ verb: "photo", objectType: "Image" });
    expect(item?.imageUrl).toBe("https://ig.example/p.jpg");
  });

  it("sanitizes hostile HTML in the body", () => {
    const item = mapV1Row({ ...base, content: "<p>ok</p><script>alert(1)</script>" });
    expect(item?.bodyHtml).toContain("<p>ok</p>");
    expect(item?.bodyHtml).not.toContain("<script>");
  });

  it("drops rows with no usable date", () => {
    expect(mapV1Row({ ...base, date: 0 })).toBeNull();
    expect(mapV1Row({ ...base, date: -1 })).toBeNull();
  });

  it("drops rows empty of title, body, and url", () => {
    expect(mapV1Row({ ...base, title: "  ", content: "", permalink: null })).toBeNull();
  });

  it("keeps a row that has only a permalink", () => {
    const item = mapV1Row({ ...base, title: null, content: null });
    expect(item?.url).toBe("https://example.com/42");
  });

  it("falls back to a domain-derived slug for unmapped domains", () => {
    expect(serviceFor("gdgt.com")).toBe("gdgt");
    expect(serviceFor("qik.com")).toBe("qik");
    expect(mapV1Row({ ...base, feed_domain: "gdgt.com" })?.verb).toBe("posted");
  });
});

describe("fallbackService", () => {
  it("strips www and takes the leading label", () => {
    expect(fallbackService("www.gdgt.com")).toBe("gdgt");
    expect(fallbackService("qik.com")).toBe("qik");
    expect(fallbackService(null)).toBe("web");
  });
});

describe("firstImage", () => {
  it("returns the first web image src or null", () => {
    expect(firstImage('<img src="https://x/y.png">')).toBe("https://x/y.png");
    expect(firstImage('<img src="/relative.png">')).toBeNull();
    expect(firstImage("<p>no image</p>")).toBeNull();
    expect(firstImage(null)).toBeNull();
  });
});
