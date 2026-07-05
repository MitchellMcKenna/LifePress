/**
 * Mastodon connector: a user's public statuses via the instance's public API
 * (no token needed for public accounts). Config: instance + handle.
 */
import { z } from "zod";
import { renderForLimit } from "../crosspost.ts";
import type { Connector, NormalizedItem, PublishResult, RawEntry } from "../types.ts";

const configSchema = z.object({
  /** Instance base, e.g. "mastodon.social" (no scheme) or full URL */
  instance: z.string().min(3),
  /** Account handle on that instance, without leading @ */
  handle: z.string().min(1),
  /** Resolved numeric account id (cached after first poll) */
  account_id: z.string().optional(),
});

interface MastodonStatus {
  id: string;
  created_at: string;
  url: string | null;
  content: string; // HTML
  visibility: "public" | "unlisted" | "private" | "direct";
  sensitive: boolean;
  spoiler_text: string;
  reblog: unknown | null;
  media_attachments: Array<{ type: string; url: string; preview_url?: string }>;
  tags: Array<{ name: string }>;
}

function baseUrl(instance: string): string {
  return instance.startsWith("http") ? instance.replace(/\/$/, "") : `https://${instance}`;
}

export const mastodonConnector: Connector = {
  service: "mastodon",
  displayName: "Mastodon",
  auth: "none",
  configSchema,
  setup: {
    fields: [
      { key: "instance", label: "Instance", placeholder: "mastodon.social", required: true },
      { key: "handle", label: "Handle (without @)", placeholder: "yourname", required: true },
      {
        key: "accessToken",
        label: "Access token (optional — enables crossposting)",
        placeholder: "paste your access token",
        secret: true,
      },
    ],
    help: [
      "Reading public posts needs no token — just instance + handle.",
      "To CROSSPOST to Mastodon, add an access token:",
      "1. On your instance: Preferences → Development → New application",
      "2. Scopes: check write:statuses and write:media",
      "3. Submit, open the app, copy “Your access token” into the field above.",
    ].join("\n"),
    helpUrl: "https://docs.joinmastodon.org/client/token/",
  },

  async poll(ctx) {
    const config = configSchema.parse(ctx.connection.config);
    const base = baseUrl(config.instance);
    const headers = { "user-agent": "LifePress/2.0 (+https://lifepress.me)" };

    let accountId = config.account_id;
    if (!accountId) {
      const res = await ctx.fetch(
        `${base}/api/v1/accounts/lookup?acct=${encodeURIComponent(config.handle)}`,
        { headers },
      );
      if (!res.ok) throw new Error(`Mastodon account lookup failed: HTTP ${res.status}`);
      accountId = ((await res.json()) as { id: string }).id;
    }

    const sinceId = typeof ctx.connection.cursor === "string" ? ctx.connection.cursor : null;
    const params = new URLSearchParams({ limit: "40", exclude_replies: "true" });
    if (sinceId) params.set("since_id", sinceId);

    const res = await ctx.fetch(`${base}/api/v1/accounts/${accountId}/statuses?${params}`, {
      headers,
    });
    if (!res.ok) throw new Error(`Mastodon statuses fetch failed: HTTP ${res.status}`);
    const statuses = (await res.json()) as MastodonStatus[];

    const newest = statuses[0]?.id ?? sinceId;
    return {
      entries: statuses
        .filter((s) => s.visibility === "public" && !s.reblog)
        .map((s) => ({ id: s.id, data: s })),
      cursor: newest,
      // persist resolved account id so we skip the lookup next time
      ...(config.account_id ? {} : { configPatch: { account_id: accountId } }),
    };
  },

  normalize(entry: RawEntry, connection): NormalizedItem | null {
    const status = entry.data as MastodonStatus;
    if (status.sensitive && status.spoiler_text) return null; // respect CWs by default
    const publishedAt = new Date(status.created_at);
    const config = connection.config as { instance?: string; handle?: string };
    const image = status.media_attachments.find((m) => m.type === "image");
    const tags = status.tags.map((t) => t.name);

    return {
      externalId: status.id,
      verb: "posted",
      objectType: "Note",
      as2: {
        "@context": "https://www.w3.org/ns/activitystreams",
        type: "Note",
        content: status.content,
        url: status.url,
        published: publishedAt.toISOString(),
        ...(image ? { image: { type: "Image", url: image.url } } : {}),
        ...(tags.length ? { tag: tags.map((t) => ({ type: "Hashtag", name: t })) } : {}),
        "lifepress:service": "mastodon",
        "lifepress:raw": { id: status.id, instance: config.instance, handle: config.handle },
      },
      publishedAt,
      title: null,
      bodyHtml: status.content,
      url: status.url,
      imageUrl: image?.preview_url ?? image?.url ?? null,
      tags,
    };
  },

  /**
   * POSSE to Mastodon. Requires a personal access token (write:statuses,
   * write:media) pasted into the connection — no OAuth app needed.
   */
  async publish(ctx, post): Promise<PublishResult> {
    const config = configSchema.parse(ctx.connection.config);
    const base = baseUrl(config.instance);
    const token = await ctx.getFreshToken();
    if (!token) throw new Error("Mastodon connection has no access token for crossposting");
    const headers = { authorization: `Bearer ${token}` };

    const mediaIds: string[] = [];
    for (const image of post.images.slice(0, 4)) {
      const img = await ctx.fetch(image.url);
      if (!img.ok) continue;
      const form = new FormData();
      form.append("file", await img.blob(), "image");
      if (image.alt) form.append("description", image.alt);
      const upload = await ctx.fetch(`${base}/api/v2/media`, {
        method: "POST",
        headers,
        body: form,
      });
      if (!upload.ok) throw new Error(`Mastodon media upload failed: HTTP ${upload.status}`);
      mediaIds.push(((await upload.json()) as { id: string }).id);
    }

    const { text } = renderForLimit(post, 500);
    const res = await ctx.fetch(`${base}/api/v1/statuses`, {
      method: "POST",
      headers: { ...headers, "content-type": "application/json" },
      body: JSON.stringify({ status: text, media_ids: mediaIds }),
    });
    if (!res.ok) throw new Error(`Mastodon status post failed: HTTP ${res.status}`);
    const status = (await res.json()) as { id: string; url: string };
    return { url: status.url, externalId: status.id };
  },
};
