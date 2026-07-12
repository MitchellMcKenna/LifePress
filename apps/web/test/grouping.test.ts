import { describe, expect, it } from "vitest";
import { groupTimeline } from "../src/grouping.ts";
import type { TimelineItem } from "../src/pages.ts";

let seq = 0;
function mk(over: Partial<TimelineItem> = {}): TimelineItem {
  seq++;
  return {
    id: seq,
    publicId: `id${seq}`,
    service: "twitter",
    verb: "posted",
    objectType: "Note",
    title: null,
    bodyHtml: "<p>hi</p>",
    summaryHtml: null,
    url: null,
    imageUrl: null,
    publishedAt: new Date("2024-06-03T12:00:00Z"),
    ...over,
  };
}

describe("groupTimeline", () => {
  it("folds a run of >=3 same service+verb items on one day into a group", () => {
    const nodes = groupTimeline([mk(), mk(), mk(), mk()]);
    expect(nodes).toHaveLength(1);
    expect(nodes[0]?.kind).toBe("group");
    if (nodes[0]?.kind === "group") {
      expect(nodes[0].items).toHaveLength(4);
      expect(nodes[0].service).toBe("twitter");
      expect(nodes[0].verb).toBe("posted");
    }
  });

  it("leaves runs of 1-2 as individual items", () => {
    const nodes = groupTimeline([mk(), mk()]);
    expect(nodes.map((n) => n.kind)).toEqual(["item", "item"]);
  });

  it("never folds photos (verb photo or objectType Image)", () => {
    const photos = [
      mk({ service: "instagram", verb: "photo", objectType: "Image" }),
      mk({ service: "instagram", verb: "photo", objectType: "Image" }),
      mk({ service: "instagram", verb: "photo", objectType: "Image" }),
    ];
    expect(groupTimeline(photos).every((n) => n.kind === "item")).toBe(true);
  });

  it("never folds Articles or native posts", () => {
    const articles = [
      mk({ service: "blog", objectType: "Article" }),
      mk({ service: "blog", objectType: "Article" }),
      mk({ service: "blog", objectType: "Article" }),
    ];
    const native = [
      mk({ service: "native" }),
      mk({ service: "native" }),
      mk({ service: "native" }),
    ];
    expect(groupTimeline(articles).every((n) => n.kind === "item")).toBe(true);
    expect(groupTimeline(native).every((n) => n.kind === "item")).toBe(true);
  });

  it("breaks a run at a UTC day boundary", () => {
    const nodes = groupTimeline([
      mk({ publishedAt: new Date("2024-06-03T10:00:00Z") }),
      mk({ publishedAt: new Date("2024-06-03T09:00:00Z") }),
      mk({ publishedAt: new Date("2024-06-03T08:00:00Z") }),
      mk({ publishedAt: new Date("2024-06-02T23:00:00Z") }),
      mk({ publishedAt: new Date("2024-06-02T22:00:00Z") }),
      mk({ publishedAt: new Date("2024-06-02T21:00:00Z") }),
    ]);
    expect(nodes).toHaveLength(2);
    expect(nodes.every((n) => n.kind === "group")).toBe(true);
  });

  it("breaks a run when service or verb changes", () => {
    const nodes = groupTimeline([
      mk({ service: "twitter" }),
      mk({ service: "twitter" }),
      mk({ service: "github", verb: "pushed" }),
      mk({ service: "twitter" }),
    ]);
    // 2 twitter (too short) + 1 github + 1 twitter → all individual
    expect(nodes.map((n) => n.kind)).toEqual(["item", "item", "item", "item"]);
  });

  it("groups a burst while leaving surrounding singles alone", () => {
    const nodes = groupTimeline([
      mk({ service: "github", verb: "starred", objectType: "Page" }),
      mk({ service: "twitter" }),
      mk({ service: "twitter" }),
      mk({ service: "twitter" }),
      mk({ service: "swarm", verb: "checked-in" }),
    ]);
    expect(nodes.map((n) => n.kind)).toEqual(["item", "group", "item"]);
    if (nodes[1]?.kind === "group") expect(nodes[1].items).toHaveLength(3);
  });
});
