import { describe, expect, it } from "vitest";
import { githubConnector } from "../src/github/index.ts";
import type { ConnectionState, PollContext } from "../src/types.ts";

const EVENTS_FIXTURE = [
  {
    id: "100",
    type: "WatchEvent",
    created_at: "2026-07-01T10:00:00Z",
    actor: { login: "mitch" },
    repo: { name: "fedify-dev/fedify" },
    payload: { action: "started" },
  },
  {
    id: "101",
    type: "PushEvent",
    created_at: "2026-07-01T11:00:00Z",
    repo: { name: "mitchellmckenna/LifePress" },
    payload: { ref: "refs/heads/v2", commits: [{ sha: "a" }, { sha: "b" }] },
  },
  {
    id: "102",
    type: "IssueCommentEvent", // unhandled — filtered at poll
    created_at: "2026-07-01T12:00:00Z",
    repo: { name: "x/y" },
  },
  {
    id: "103",
    type: "CreateEvent",
    created_at: "2026-07-01T13:00:00Z",
    repo: { name: "mitchellmckenna/new-thing" },
    payload: { ref_type: "branch" }, // branch creation — dropped at normalize
  },
];

const connection: ConnectionState = {
  id: "c1",
  userId: "u1",
  service: "github",
  config: { username: "mitchellmckenna" },
  etag: null,
  lastModified: null,
  cursor: null,
};

function ctx(response: Response): PollContext {
  return {
    connection,
    getFreshToken: async () => null,
    fetch: (async () => response) as typeof fetch,
  };
}

describe("github connector", () => {
  it("filters to handled event types and preserves etag + poll interval", async () => {
    const res = new Response(JSON.stringify(EVENTS_FIXTURE), {
      status: 200,
      headers: { etag: 'W/"abc"', "x-poll-interval": "60" },
    });
    const result = await githubConnector.poll(ctx(res));
    expect(result.entries.map((e) => e.id)).toEqual(["100", "101", "103"]);
    expect(result.etag).toBe('W/"abc"');
    expect(result.minIntervalS).toBe(60);
  });

  it("maps WatchEvent to starred/Page", () => {
    const item = githubConnector.normalize({ id: "100", data: EVENTS_FIXTURE[0] }, connection);
    expect(item).toMatchObject({
      verb: "starred",
      objectType: "Page",
      title: "Starred fedify-dev/fedify",
      url: "https://github.com/fedify-dev/fedify",
    });
  });

  it("maps PushEvent to pushed/Note with commit count and branch", () => {
    const item = githubConnector.normalize({ id: "101", data: EVENTS_FIXTURE[1] }, connection);
    expect(item?.verb).toBe("pushed");
    expect(item?.title).toBe("Pushed 2 commits to mitchellmckenna/LifePress (v2)");
  });

  it("drops branch CreateEvents", () => {
    expect(
      githubConnector.normalize({ id: "103", data: EVENTS_FIXTURE[3] }, connection),
    ).toBeNull();
  });

  it("returns notModified on 304", async () => {
    const result = await githubConnector.poll(
      ctx(new Response(null, { status: 304, headers: { "x-poll-interval": "60" } })),
    );
    expect(result.notModified).toBe(true);
  });
});
