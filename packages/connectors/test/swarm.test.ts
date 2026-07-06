import { describe, expect, it } from "vitest";
import { swarmConnector } from "../src/swarm/index.ts";
import type { ConnectionState, PollContext } from "../src/types.ts";

function conn(cursor: unknown = null): ConnectionState {
  return {
    id: "c1",
    userId: "u1",
    service: "swarm",
    config: {},
    etag: null,
    lastModified: null,
    cursor,
  };
}

function ctx(connection: ConnectionState, pages: unknown[][]): PollContext {
  let call = 0;
  return {
    connection,
    getFreshToken: async () => "fsq-token",
    fetch: (async () =>
      new Response(JSON.stringify({ response: { checkins: { items: pages[call++] ?? [] } } }), {
        status: 200,
      })) as typeof fetch,
  };
}

function checkin(id: string, createdAt: number, over: Record<string, unknown> = {}) {
  return {
    id,
    createdAt,
    shout: "great coffee <3",
    venue: {
      id: `v-${id}`,
      name: "Blue Bottle Coffee",
      location: { lat: 38.5816, lng: -121.4944, city: "Sacramento", state: "CA" },
      categories: [{ name: "Coffee Shop", primary: true }],
    },
    photos: { items: [{ prefix: "https://fastly.4sqi.net/img/general/", suffix: "/photo.jpg" }] },
    ...over,
  };
}

describe("swarm connector", () => {
  it("first poll: fetches newest + starts backfill, sets cursor", async () => {
    const newest = [checkin("a", 1000), checkin("b", 900)];
    const result = await swarmConnector.poll(ctx(conn(), [newest, newest, []]));
    // dedup across newest + backfill pages
    expect(result.entries.map((e) => e.id).sort()).toEqual(["a", "b"]);
    const cursor = result.cursor as { newest: number; backfillDone: boolean };
    expect(cursor.newest).toBe(1000);
    expect(cursor.backfillDone).toBe(true); // short pages end backfill
    expect(result.minIntervalS).toBeUndefined();
  });

  it("incremental poll: only entries newer than the watermark", async () => {
    const page = [checkin("new", 2000), checkin("a", 1000)];
    const result = await swarmConnector.poll(
      ctx(conn({ newest: 1000, backfillDone: true, backfillOffset: 2 }), [page]),
    );
    expect(result.entries.map((e) => e.id)).toEqual(["new"]);
    expect((result.cursor as { newest: number }).newest).toBe(2000);
  });

  it("backfill in progress: slower cadence + offset advances", async () => {
    const full = Array.from({ length: 100 }, (_, i) => checkin(`h${i}`, 500 - i));
    const pages = [[checkin("a", 1000)], full, full, full, full, full];
    const result = await swarmConnector.poll(ctx(conn({ newest: 1000, backfillOffset: 0 }), pages));
    const cursor = result.cursor as { backfillOffset: number; backfillDone: boolean };
    expect(cursor.backfillOffset).toBe(500); // 5 pages × 100
    expect(cursor.backfillDone).toBe(false);
    expect(result.minIntervalS).toBe(300);
  });

  it("normalizes a checkin: verb, Place, photo, locality", () => {
    const item = swarmConnector.normalize({ id: "a", data: checkin("a", 1717200000) }, conn());
    expect(item).toMatchObject({
      externalId: "a",
      verb: "checked-in",
      objectType: "Note",
      title: "Checked in at Blue Bottle Coffee",
      url: "https://foursquare.com/v/v-a",
      imageUrl: "https://fastly.4sqi.net/img/general/original/photo.jpg",
    });
    expect(item?.bodyHtml).toContain("great coffee &lt;3");
    expect(item?.bodyHtml).toContain("📍 Blue Bottle Coffee — Sacramento, CA");
    const location = item?.as2.location as { type: string; latitude: number; name: string };
    expect(location.type).toBe("Place");
    expect(location.latitude).toBe(38.5816);
    expect(location.name).toBe("Blue Bottle Coffee");
  });

  it("skips venueless events", () => {
    const item = swarmConnector.normalize(
      { id: "x", data: checkin("x", 1000, { venue: undefined }) },
      conn(),
    );
    expect(item).toBeNull();
  });
});
