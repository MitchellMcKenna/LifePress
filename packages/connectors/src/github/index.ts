/**
 * GitHub public-events connector. Uses the REST events API directly —
 * it natively supports ETags and advertises its own poll interval
 * (X-Poll-Interval), so no client library is needed.
 *
 * Works unauthenticated for public events; a token (auth: token, optional)
 * raises rate limits.
 */
import { z } from "zod";
import type { Connector, NormalizedItem, RawEntry } from "../types.ts";

const configSchema = z.object({
  /** GitHub username whose public activity to ingest */
  username: z.string().min(1),
});

interface GithubEvent {
  id: string;
  type: string;
  created_at: string;
  actor?: { login?: string };
  repo?: { name?: string; url?: string };
  payload?: Record<string, unknown>;
}

function repoUrl(event: GithubEvent): string {
  return `https://github.com/${event.repo?.name ?? ""}`;
}

const HANDLED = new Set(["WatchEvent", "PushEvent", "ReleaseEvent", "CreateEvent", "PublicEvent"]);

export const githubConnector: Connector = {
  service: "github",
  displayName: "GitHub",
  auth: "none",
  configSchema,
  setup: {
    fields: [{ key: "username", label: "GitHub username", placeholder: "octocat", required: true }],
    help: "Just your GitHub username — reads your public activity (stars, pushes, releases). No token needed.",
  },

  async poll(ctx) {
    const { username } = configSchema.parse(ctx.connection.config);
    const headers: Record<string, string> = {
      "user-agent": "LifePress/2.0 (+https://lifepress.me)",
      accept: "application/vnd.github+json",
      "x-github-api-version": "2022-11-28",
    };
    const token = await ctx.getFreshToken();
    if (token) headers.authorization = `Bearer ${token}`;
    if (ctx.connection.etag) headers["if-none-match"] = ctx.connection.etag;

    const res = await ctx.fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=100`,
      { headers },
    );
    const pollInterval = res.headers.get("x-poll-interval");
    if (res.status === 304) {
      return {
        entries: [],
        notModified: true,
        ...(pollInterval ? { minIntervalS: Number(pollInterval) } : {}),
      };
    }
    if (!res.ok) throw new Error(`GitHub events fetch failed: HTTP ${res.status} for ${username}`);

    const events = (await res.json()) as GithubEvent[];
    return {
      entries: events.filter((e) => HANDLED.has(e.type)).map((e) => ({ id: e.id, data: e })),
      etag: res.headers.get("etag"),
      ...(pollInterval ? { minIntervalS: Number(pollInterval) } : {}),
    };
  },

  normalize(entry: RawEntry): NormalizedItem | null {
    const event = entry.data as GithubEvent;
    const repo = event.repo?.name ?? "unknown/repo";
    const url = repoUrl(event);
    const publishedAt = new Date(event.created_at);
    const payload = event.payload ?? {};

    let verb: string;
    let objectType: string;
    let title: string;
    let itemUrl = url;

    switch (event.type) {
      case "WatchEvent": {
        verb = "starred";
        objectType = "Page";
        title = `Starred ${repo}`;
        break;
      }
      case "PushEvent": {
        const commits = Array.isArray(payload.commits) ? payload.commits.length : 0;
        const ref = typeof payload.ref === "string" ? payload.ref.replace("refs/heads/", "") : "";
        verb = "pushed";
        objectType = "Note";
        title = `Pushed ${commits} commit${commits === 1 ? "" : "s"} to ${repo}${ref ? ` (${ref})` : ""}`;
        break;
      }
      case "ReleaseEvent": {
        const release = payload.release as
          | { name?: string; tag_name?: string; html_url?: string }
          | undefined;
        verb = "released";
        objectType = "Page";
        title = `Released ${release?.name || release?.tag_name || "a release"} of ${repo}`;
        itemUrl = release?.html_url ?? url;
        break;
      }
      case "CreateEvent": {
        if (payload.ref_type !== "repository") return null; // skip branch/tag creation noise
        verb = "created";
        objectType = "Page";
        title = `Created repository ${repo}`;
        break;
      }
      case "PublicEvent": {
        verb = "open-sourced";
        objectType = "Page";
        title = `Open-sourced ${repo}`;
        break;
      }
      default:
        return null;
    }

    return {
      externalId: event.id,
      verb,
      objectType,
      as2: {
        "@context": "https://www.w3.org/ns/activitystreams",
        type: objectType,
        name: title,
        url: itemUrl,
        published: publishedAt.toISOString(),
        "lifepress:service": "github",
        "lifepress:verb": verb,
        "lifepress:raw": { id: event.id, type: event.type, repo, payload },
      },
      publishedAt,
      title,
      url: itemUrl,
      tags: [],
    };
  },
};
