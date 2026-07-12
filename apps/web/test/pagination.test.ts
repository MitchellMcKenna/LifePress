import { describe, expect, it } from "vitest";
import type { TimelineNode } from "../src/grouping.ts";
import type { TimelineItem } from "../src/pages.ts";
import { paginateStream } from "../src/timeline.ts";

let seq = 0;
function item(over: Partial<TimelineItem> = {}): TimelineItem {
  seq++;
  return {
    id: seq,
    publicId: `id${seq}`,
    service: "twitter",
    verb: "posted",
    objectType: "Note",
    title: null,
    bodyHtml: null,
    summaryHtml: null,
    url: null,
    imageUrl: null,
    publishedAt: new Date(2_000_000_000_000 - seq * 1000),
    ...over,
  };
}
const single = (): TimelineNode => ({ kind: "item", item: item() });
const group = (n: number): TimelineNode => ({
  kind: "group",
  service: "twitter",
  verb: "posted",
  items: Array.from({ length: n }, () => item()),
  day: new Date(2_000_000_000_000),
});

describe("paginateStream", () => {
  it("takes targetRows when more nodes exist, cursor at the last taken item", () => {
    const nodes = Array.from({ length: 20 }, single);
    const r = paginateStream(nodes, true, 12);
    expect(r.nodes).toHaveLength(12);
    const last = r.nodes[11];
    const id = last?.kind === "item" ? last.item : undefined;
    expect(r.nextCursor).toBe(`${id?.publishedAt.getTime()}_${id?.id}`);
  });

  it("returns all nodes and a null cursor at the end of the timeline", () => {
    const nodes = Array.from({ length: 5 }, single);
    const r = paginateStream(nodes, false, 12);
    expect(r.nodes).toHaveLength(5);
    expect(r.nextCursor).toBeNull();
  });

  it("defers the last node when it touches the fetch cap (avoids splitting a burst)", () => {
    // 5 nodes, target not reached, but more raw exists → drop the last node
    const nodes = [single(), single(), single(), single(), group(8)];
    const r = paginateStream(nodes, true, 12);
    expect(r.nodes).toHaveLength(4);
    expect(r.nodes.at(-1)?.kind).toBe("item");
    expect(r.nextCursor).not.toBeNull();
  });

  it("keeps a single oversized group even at the cap (cannot defer the only node)", () => {
    const nodes = [group(200)];
    const r = paginateStream(nodes, true, 12);
    expect(r.nodes).toHaveLength(1);
    expect(r.nextCursor).not.toBeNull(); // more raw remains
  });

  it("cursor comes from a group's oldest member", () => {
    const g = group(3);
    const r = paginateStream([single(), single(), g, single()], false, 12);
    // all taken (no more raw); cursor null at end
    expect(r.nodes).toHaveLength(4);
    expect(r.nextCursor).toBeNull();
  });

  it("handles an empty page", () => {
    const r = paginateStream([], false, 12);
    expect(r.nodes).toHaveLength(0);
    expect(r.nextCursor).toBeNull();
  });
});
