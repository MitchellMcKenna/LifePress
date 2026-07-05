/**
 * YouTube connector: the user's liked (LL) and favorited (FL…) videos via the
 * Data API with Google OAuth (youtube.readonly). Playlist ids are resolved
 * once and cached in config. Note: comments you author are NOT retrievable
 * via the Data API — that will be an archive-import (Takeout) feature.
 */
import { z } from "zod";
import type { Connector, NormalizedItem, RawEntry } from "../types.ts";

const configSchema = z.object({
  likes_playlist: z.string().optional(),
  favorites_playlist: z.string().optional(),
});

const API = "https://www.googleapis.com/youtube/v3";

interface PlaylistItem {
  id: string;
  snippet: {
    publishedAt: string; // when ADDED to the playlist (= when liked)
    title: string;
    description?: string;
    thumbnails?: Record<string, { url: string }>;
    resourceId: { videoId: string };
    videoOwnerChannelTitle?: string;
  };
}

interface StreamEntry {
  stream: "likes" | "favorites";
  item: PlaylistItem;
}

type Cursor = { likes?: string; favorites?: string };

async function fetchPlaylist(
  ctx: { fetch: typeof fetch },
  token: string,
  playlistId: string,
): Promise<PlaylistItem[]> {
  const params = new URLSearchParams({
    part: "snippet",
    playlistId,
    maxResults: "50",
  });
  const res = await ctx.fetch(`${API}/playlistItems?${params}`, {
    headers: { authorization: `Bearer ${token}` },
  });
  if (res.status === 404) return []; // favorites playlist often doesn't exist anymore
  if (res.status === 401) throw new Error("YouTube token rejected (401)");
  if (!res.ok) throw new Error(`YouTube playlistItems failed: HTTP ${res.status}`);
  return ((await res.json()) as { items?: PlaylistItem[] }).items ?? [];
}

export const youtubeConnector: Connector = {
  service: "youtube",
  displayName: "YouTube (likes + favorites)",
  auth: "oauth2",
  configSchema,
  setup: {
    fields: [],
    help: "Connect with the YouTube button (Google OAuth) — no fields to fill. Requires the instance admin to have set GOOGLE_CLIENT_ID/SECRET. Imports your liked and favorited videos. (Your own comments aren't available via the API.)",
  },

  async poll(ctx) {
    const token = await ctx.getFreshToken();
    if (!token) throw new Error("YouTube connection has no access token");
    const config = configSchema.parse(ctx.connection.config);

    let { likes_playlist, favorites_playlist } = config;
    if (!likes_playlist) {
      const res = await ctx.fetch(`${API}/channels?part=contentDetails&mine=true`, {
        headers: { authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`YouTube channels fetch failed: HTTP ${res.status}`);
      const body = (await res.json()) as {
        items?: Array<{
          contentDetails?: { relatedPlaylists?: { likes?: string; favorites?: string } };
        }>;
      };
      const related = body.items?.[0]?.contentDetails?.relatedPlaylists;
      likes_playlist = related?.likes || "LL";
      favorites_playlist = related?.favorites || undefined;
    }

    const cursor = (ctx.connection.cursor ?? {}) as Cursor;
    const entries: RawEntry[] = [];
    const nextCursor: Cursor = { ...cursor };

    const streams: Array<{ stream: "likes" | "favorites"; playlist: string | undefined }> = [
      { stream: "likes", playlist: likes_playlist },
      { stream: "favorites", playlist: favorites_playlist },
    ];
    for (const { stream, playlist } of streams) {
      if (!playlist) continue;
      const items = await fetchPlaylist(ctx, token, playlist);
      const seen = cursor[stream] ?? "";
      let newest = seen;
      for (const item of items) {
        if (item.snippet.publishedAt > seen) {
          entries.push({
            id: `${stream}-${item.snippet.resourceId.videoId}`,
            data: { stream, item },
          });
          if (item.snippet.publishedAt > newest) newest = item.snippet.publishedAt;
        }
      }
      nextCursor[stream] = newest;
    }

    return {
      entries,
      cursor: nextCursor,
      ...(config.likes_playlist
        ? {}
        : { configPatch: { likes_playlist, favorites_playlist: favorites_playlist ?? null } }),
    };
  },

  normalize(entry: RawEntry): NormalizedItem | null {
    const { stream, item } = entry.data as StreamEntry;
    const videoId = item.snippet.resourceId.videoId;
    const url = `https://www.youtube.com/watch?v=${videoId}`;
    const publishedAt = new Date(item.snippet.publishedAt);
    const verb = stream === "likes" ? "liked" : "favorited";
    const thumbnail =
      item.snippet.thumbnails?.medium?.url ?? item.snippet.thumbnails?.default?.url ?? null;
    const channel = item.snippet.videoOwnerChannelTitle;

    return {
      externalId: entry.id,
      verb,
      objectType: "Video",
      as2: {
        "@context": "https://www.w3.org/ns/activitystreams",
        type: "Video",
        name: item.snippet.title,
        url,
        published: publishedAt.toISOString(),
        ...(thumbnail ? { image: { type: "Image", url: thumbnail } } : {}),
        "lifepress:service": "youtube",
        "lifepress:verb": verb,
        "lifepress:raw": { videoId, channel },
      },
      publishedAt,
      title: `${verb === "liked" ? "Liked" : "Favorited"}: ${item.snippet.title}${channel ? ` — ${channel}` : ""}`,
      url,
      imageUrl: thumbnail,
      tags: [],
    };
  },
};
