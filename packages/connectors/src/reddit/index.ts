/**
 * Reddit connector: the user's own upvotes and comments via the OAuth API
 * (scopes: identity history read). Username is resolved once and cached in
 * config; separate created_utc high-water cursors per stream.
 */
import { z } from "zod";
import type { Connector, NormalizedItem, RawEntry } from "../types.ts";

const configSchema = z.object({
  username: z.string().optional(),
});

const API = "https://oauth.reddit.com";
const UA = "web:lifepress:2.0 (by /u/lifepress)";

interface RedditThing {
  kind: "t1" | "t3"; // t1 = comment, t3 = link
  data: {
    id: string;
    name: string; // fullname, e.g. t3_abc
    created_utc: number;
    permalink?: string;
    subreddit?: string;
    // t3 (link)
    title?: string;
    url?: string;
    thumbnail?: string;
    // t1 (comment)
    body_html?: string;
    link_title?: string;
    link_permalink?: string;
  };
}

interface StreamEntry {
  stream: "upvoted" | "comments";
  thing: RedditThing;
}

type Cursor = { upvoted?: number; comments?: number };

async function fetchListing(
  ctx: { fetch: typeof fetch },
  token: string,
  path: string,
): Promise<RedditThing[]> {
  const res = await ctx.fetch(`${API}${path}`, {
    headers: { authorization: `Bearer ${token}`, "user-agent": UA },
  });
  if (res.status === 401) throw new Error("Reddit token rejected (401)");
  if (!res.ok) throw new Error(`Reddit fetch failed: HTTP ${res.status} for ${path}`);
  const body = (await res.json()) as { data?: { children?: RedditThing[] } };
  return body.data?.children ?? [];
}

export const redditConnector: Connector = {
  service: "reddit",
  displayName: "Reddit",
  auth: "oauth2",
  configSchema,
  setup: {
    fields: [],
    help: "Connect with the Reddit button (OAuth) — no fields to fill. Requires the instance admin to have set REDDIT_CLIENT_ID/SECRET. Imports your upvoted posts and comments.",
  },

  async poll(ctx) {
    const token = await ctx.getFreshToken();
    if (!token) throw new Error("Reddit connection has no access token");
    const config = configSchema.parse(ctx.connection.config);

    let username = config.username;
    if (!username) {
      const res = await ctx.fetch(`${API}/api/v1/me`, {
        headers: { authorization: `Bearer ${token}`, "user-agent": UA },
      });
      if (!res.ok) throw new Error(`Reddit identity fetch failed: HTTP ${res.status}`);
      username = ((await res.json()) as { name: string }).name;
    }

    const cursor = (ctx.connection.cursor ?? {}) as Cursor;
    const [upvoted, comments] = await Promise.all([
      fetchListing(ctx, token, `/user/${username}/upvoted?limit=50`),
      fetchListing(ctx, token, `/user/${username}/comments?limit=50`),
    ]);

    const entries: RawEntry[] = [];
    let maxUpvoted = cursor.upvoted ?? 0;
    for (const thing of upvoted) {
      if (thing.data.created_utc > (cursor.upvoted ?? 0)) {
        entries.push({ id: `upvoted-${thing.data.name}`, data: { stream: "upvoted", thing } });
        maxUpvoted = Math.max(maxUpvoted, thing.data.created_utc);
      }
    }
    let maxComments = cursor.comments ?? 0;
    for (const thing of comments) {
      if (thing.data.created_utc > (cursor.comments ?? 0)) {
        entries.push({ id: `comment-${thing.data.name}`, data: { stream: "comments", thing } });
        maxComments = Math.max(maxComments, thing.data.created_utc);
      }
    }

    return {
      entries,
      cursor: { upvoted: maxUpvoted, comments: maxComments },
      ...(config.username ? {} : { configPatch: { username } }),
    };
  },

  normalize(entry: RawEntry): NormalizedItem | null {
    const { stream, thing } = entry.data as StreamEntry;
    const publishedAt = new Date(thing.data.created_utc * 1000);
    const permalink = thing.data.permalink ? `https://reddit.com${thing.data.permalink}` : null;

    if (stream === "upvoted") {
      const title = thing.data.title ?? "(untitled)";
      const url = thing.data.url && thing.data.url.startsWith("http") ? thing.data.url : permalink;
      return {
        externalId: entry.id,
        verb: "upvoted",
        objectType: "Page",
        as2: {
          "@context": "https://www.w3.org/ns/activitystreams",
          type: "Page",
          name: title,
          url,
          published: publishedAt.toISOString(),
          "lifepress:service": "reddit",
          "lifepress:verb": "upvoted",
          "lifepress:raw": { name: thing.data.name, subreddit: thing.data.subreddit },
        },
        publishedAt,
        title: `Upvoted: ${title}`,
        url,
        tags: thing.data.subreddit ? [thing.data.subreddit] : [],
      };
    }

    // comment
    const decoded = decodeHtmlEntities(thing.data.body_html ?? "");
    const commentUrl = thing.data.link_permalink
      ? `${thing.data.link_permalink}${thing.data.id}/`
      : permalink;
    return {
      externalId: entry.id,
      verb: "commented",
      objectType: "Note",
      as2: {
        "@context": "https://www.w3.org/ns/activitystreams",
        type: "Note",
        content: decoded,
        url: commentUrl,
        published: publishedAt.toISOString(),
        "lifepress:service": "reddit",
        "lifepress:verb": "commented",
        "lifepress:raw": { name: thing.data.name, subreddit: thing.data.subreddit },
      },
      publishedAt,
      title: thing.data.link_title ? `Commented on: ${thing.data.link_title}` : null,
      bodyHtml: decoded,
      url: commentUrl,
      tags: thing.data.subreddit ? [thing.data.subreddit] : [],
    };
  },
};

/** Reddit returns body_html entity-encoded (&lt;p&gt;...) */
function decodeHtmlEntities(html: string): string {
  return html
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&amp;", "&");
}
