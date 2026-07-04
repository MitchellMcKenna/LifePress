import { describe, expect, it } from "vitest";
import { blueskyConnector } from "../src/bluesky/index.ts";
import { htmlToText, renderForLimit } from "../src/crosspost.ts";
import { mastodonConnector } from "../src/mastodon/index.ts";
import type { ConnectionState, PublishablePost, PublishContext } from "../src/types.ts";

const CANON = "https://lifepress.me/@mitch/items/01ABC";

function post(overrides: Partial<PublishablePost> = {}): PublishablePost {
  return { text: "Hello world", title: null, canonicalUrl: CANON, images: [], ...overrides };
}

describe("renderForLimit (the micro.blog rule)", () => {
  it("posts short text natively with NO backlink", () => {
    const r = renderForLimit(post(), 500);
    expect(r).toEqual({ text: "Hello world", linked: false });
  });

  it("truncates long text and appends the canonical link", () => {
    const r = renderForLimit(post({ text: "x".repeat(400) }), 300);
    expect(r.linked).toBe(true);
    expect(r.text.endsWith(`… ${CANON}`)).toBe(true);
    expect([...r.text].length).toBeLessThanOrEqual(300);
  });

  it("titled posts always link back", () => {
    const r = renderForLimit(post({ title: "My Article", text: "irrelevant" }), 500);
    expect(r).toEqual({ text: `My Article ${CANON}`, linked: true });
  });

  it("htmlToText strips tags and decodes entities", () => {
    expect(htmlToText("<p>a &amp; b</p><p>c<br>d</p>")).toBe("a & b\n\nc\nd");
  });
});

function publishCtx(
  service: string,
  config: Record<string, unknown>,
  handler: (url: string, init?: RequestInit) => Response | Promise<Response>,
  token: string | null = "tok",
): PublishContext {
  const connection: ConnectionState = {
    id: "c1",
    userId: "u1",
    service,
    config,
    etag: null,
    lastModified: null,
    cursor: null,
  };
  return {
    connection,
    getFreshToken: async () => token,
    fetch: (async (url: RequestInfo | URL, init?: RequestInit) =>
      handler(String(url), init)) as typeof fetch,
  };
}

describe("mastodon publish", () => {
  it("posts a status and returns the syndication url", async () => {
    const calls: Array<{ url: string; body: unknown }> = [];
    const ctx = publishCtx(
      "mastodon",
      { instance: "mastodon.social", handle: "mitch" },
      (url, init) => {
        calls.push({ url, body: init?.body ? JSON.parse(String(init.body)) : null });
        return new Response(
          JSON.stringify({ id: "999", url: "https://mastodon.social/@mitch/999" }),
        );
      },
    );
    const result = await mastodonConnector.publish?.(ctx, post());
    expect(result).toEqual({ url: "https://mastodon.social/@mitch/999", externalId: "999" });
    expect(calls[0]?.url).toBe("https://mastodon.social/api/v1/statuses");
    expect(calls[0]?.body).toMatchObject({ status: "Hello world", media_ids: [] });
  });

  it("throws without a token", async () => {
    const ctx = publishCtx(
      "mastodon",
      { instance: "m.social", handle: "x" },
      () => new Response(),
      null,
    );
    await expect(mastodonConnector.publish?.(ctx, post())).rejects.toThrow(/access token/);
  });
});

describe("bluesky publish", () => {
  it("creates a session then a post record with link facets when truncated", async () => {
    const calls: Array<{ url: string; body: unknown }> = [];
    const ctx = publishCtx("bluesky", { handle: "mitch.bsky.social" }, (url, init) => {
      calls.push({ url, body: init?.body ? JSON.parse(String(init.body)) : null });
      if (url.includes("createSession")) {
        return new Response(JSON.stringify({ accessJwt: "jwt", did: "did:plc:me" }));
      }
      return new Response(
        JSON.stringify({ uri: "at://did:plc:me/app.bsky.feed.post/3xyz", cid: "c" }),
      );
    });
    const long = post({ text: "y".repeat(400) });
    const result = await blueskyConnector.publish?.(ctx, long);
    expect(result?.url).toBe("https://bsky.app/profile/mitch.bsky.social/post/3xyz");
    expect(result?.externalId).toBe("at://did:plc:me/app.bsky.feed.post/3xyz");

    const record = (calls[1]?.body as { record: { text: string; facets?: unknown[] } }).record;
    expect([...record.text].length).toBeLessThanOrEqual(300);
    expect(record.facets).toHaveLength(1);
  });

  it("short posts carry no facets and no link", async () => {
    const calls: Array<{ url: string; body: unknown }> = [];
    const ctx = publishCtx("bluesky", { handle: "m.bsky.social" }, (url, init) => {
      calls.push({ url, body: init?.body ? JSON.parse(String(init.body)) : null });
      if (url.includes("createSession")) {
        return new Response(JSON.stringify({ accessJwt: "jwt", did: "did:plc:me" }));
      }
      return new Response(JSON.stringify({ uri: "at://x/app.bsky.feed.post/1", cid: "c" }));
    });
    await blueskyConnector.publish?.(ctx, post());
    const record = (calls[1]?.body as { record: { text: string; facets?: unknown[] } }).record;
    expect(record.text).toBe("Hello world");
    expect(record.facets).toBeUndefined();
  });
});
