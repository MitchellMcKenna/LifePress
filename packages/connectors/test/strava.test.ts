import { describe, expect, it } from "vitest";
import { stravaConnector } from "../src/strava/index.ts";
import type { ConnectionState, PollContext } from "../src/types.ts";

const ACTIVITIES = [
  {
    id: 987654,
    name: "Morning Run",
    type: "Run",
    sport_type: "Run",
    distance: 5230.4,
    moving_time: 1712,
    total_elevation_gain: 42.5,
    start_date: "2026-07-01T13:05:00Z",
  },
  {
    id: 987655,
    name: "Secret ride",
    type: "Ride",
    sport_type: "Ride",
    distance: 20000,
    moving_time: 3600,
    start_date: "2026-07-02T09:00:00Z",
    private: true, // must be excluded
  },
];

const connection: ConnectionState = {
  id: "c1",
  userId: "u1",
  service: "strava",
  config: {},
  etag: null,
  lastModified: null,
  cursor: null,
};

function ctx(response: Response, token: string | null = "tok"): PollContext {
  return {
    connection,
    getFreshToken: async () => token,
    fetch: (async () => response) as typeof fetch,
  };
}

describe("strava connector", () => {
  it("polls activities, skips private ones, advances epoch cursor", async () => {
    const result = await stravaConnector.poll(
      ctx(new Response(JSON.stringify(ACTIVITIES), { status: 200 })),
    );
    expect(result.entries.map((e) => e.id)).toEqual(["987654"]);
    // cursor = newest start_date (incl. private) as epoch seconds
    expect(result.cursor).toBe(Math.floor(new Date("2026-07-02T09:00:00Z").getTime() / 1000));
  });

  it("normalizes a run with formatted stats", () => {
    const item = stravaConnector.normalize({ id: "987654", data: ACTIVITIES[0] }, connection);
    expect(item).toMatchObject({
      verb: "ran",
      objectType: "Note",
      title: "Morning Run",
      url: "https://www.strava.com/activities/987654",
    });
    expect(item?.summaryHtml).toBe("5.2 km · 28m · 43m elev");
  });

  it("throws when the connection has no token", async () => {
    await expect(stravaConnector.poll(ctx(new Response(), null))).rejects.toThrow(
      /no access token/,
    );
  });

  it("throws on 401 so the poller records the failure", async () => {
    await expect(stravaConnector.poll(ctx(new Response(null, { status: 401 })))).rejects.toThrow(
      /401/,
    );
  });
});
