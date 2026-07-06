/**
 * Swarm (Foursquare) connector: your check-in history via the v2 API.
 * The personal endpoints (users/self/checkins) remain free through
 * Foursquare's 2026 platform changes; tokens never expire.
 *
 * Progressive backfill: each poll fetches the newest page AND, until the
 * whole history is imported, up to BACKFILL_PAGES older pages tracked by an
 * offset cursor — a decade of check-ins arrives within hours, without one
 * giant poll. Duplicates collapse on the items unique index.
 */
import { z } from "zod";
import type { Connector, NormalizedItem, RawEntry } from "../types.ts";

const configSchema = z.object({
  /** Per-connection filters etc. arrive via the shared pipeline */
  filters: z.record(z.string(), z.unknown()).optional(),
});

const API = "https://api.foursquare.com/v2";
/** v2 requires a version date; personal endpoints are stable */
const V = "20250601";
const PAGE = 100;
const BACKFILL_PAGES = 5;

interface SwarmCheckin {
  id: string;
  createdAt: number; // unix seconds
  shout?: string;
  venue?: {
    id: string;
    name: string;
    location?: {
      lat?: number;
      lng?: number;
      city?: string;
      state?: string;
      country?: string;
      formattedAddress?: string[];
    };
    categories?: Array<{ name: string; primary?: boolean }>;
  };
  photos?: { items?: Array<{ prefix: string; suffix: string }> };
}

interface Cursor {
  /** newest createdAt seen (incremental watermark) */
  newest?: number;
  /** history backfill position; undefined once complete */
  backfillOffset?: number;
  backfillDone?: boolean;
}

function locality(checkin: SwarmCheckin): string | null {
  const loc = checkin.venue?.location;
  if (!loc) return null;
  return [loc.city, loc.state].filter(Boolean).join(", ") || loc.country || null;
}

export const swarmConnector: Connector = {
  service: "swarm",
  displayName: "Swarm (check-ins)",
  auth: "oauth2",
  configSchema,
  setup: {
    fields: [],
    help: [
      "Connect with the Swarm button (Foursquare OAuth) — no fields to fill.",
      "Requires the instance admin to have set FOURSQUARE_CLIENT_ID/SECRET.",
      "Imports your check-ins (venue, place, your shout, photos) — your FULL",
      "history backfills progressively over the first hours after connecting.",
    ].join("\n"),
    helpUrl: "https://foursquare.com/developers/home",
  },

  async poll(ctx) {
    const token = await ctx.getFreshToken();
    if (!token) throw new Error("Swarm connection has no access token");
    const cursor = (ctx.connection.cursor ?? {}) as Cursor;

    const fetchPage = async (offset: number): Promise<SwarmCheckin[]> => {
      const params = new URLSearchParams({
        oauth_token: token,
        v: V,
        limit: String(PAGE),
        offset: String(offset),
      });
      const res = await ctx.fetch(`${API}/users/self/checkins?${params}`, {
        headers: { "user-agent": "LifePress/2.0 (+https://lifepress.me)" },
      });
      if (!res.ok) throw new Error(`Swarm checkins fetch failed: HTTP ${res.status}`);
      const body = (await res.json()) as {
        response?: { checkins?: { items?: SwarmCheckin[] } };
      };
      return body.response?.checkins?.items ?? [];
    };

    const entries = new Map<string, SwarmCheckin>();

    // 1. Incremental: newest page; keep what's newer than the watermark
    const latest = await fetchPage(0);
    for (const c of latest) {
      if (!cursor.newest || c.createdAt > cursor.newest) entries.set(c.id, c);
    }
    const newest = Math.max(cursor.newest ?? 0, ...latest.map((c) => c.createdAt), 0);

    // 2. Progressive history backfill (dedupe makes overlap harmless)
    let backfillOffset = cursor.backfillOffset ?? 0;
    let backfillDone = cursor.backfillDone ?? false;
    if (!backfillDone) {
      for (let i = 0; i < BACKFILL_PAGES; i++) {
        const page = await fetchPage(backfillOffset);
        for (const c of page) entries.set(c.id, c);
        backfillOffset += page.length;
        if (page.length < PAGE) {
          backfillDone = true;
          break;
        }
      }
    }

    const nextCursor: Cursor = { backfillOffset, backfillDone };
    if (newest > 0) nextCursor.newest = newest;
    return {
      entries: [...entries.values()].map((c) => ({ id: c.id, data: c })),
      cursor: nextCursor,
      // gentle while backfilling, normal cadence after
      ...(backfillDone ? {} : { minIntervalS: 300 }),
    };
  },

  normalize(entry: RawEntry): NormalizedItem | null {
    const checkin = entry.data as SwarmCheckin;
    const venue = checkin.venue;
    if (!venue) return null; // shout-only/venueless events: skip
    const publishedAt = new Date(checkin.createdAt * 1000);
    const where = locality(checkin);
    const title = `Checked in at ${venue.name}`;
    const category = venue.categories?.find((c) => c.primary)?.name ?? venue.categories?.[0]?.name;
    const photo = checkin.photos?.items?.[0];
    const imageUrl = photo ? `${photo.prefix}original${photo.suffix}` : null;
    const url = `https://foursquare.com/v/${venue.id}`;
    const lat = venue.location?.lat;
    const lng = venue.location?.lng;

    const bodyParts = [
      checkin.shout ? `<p>${checkin.shout.replace(/</g, "&lt;")}</p>` : null,
      `<p>📍 ${venue.name}${where ? ` — ${where}` : ""}</p>`,
    ].filter(Boolean);

    return {
      externalId: checkin.id,
      verb: "checked-in",
      objectType: "Note",
      as2: {
        "@context": "https://www.w3.org/ns/activitystreams",
        type: "Note",
        name: title,
        content: bodyParts.join(""),
        url,
        published: publishedAt.toISOString(),
        // Real AS2 Place: semantically correct for any consumer; seeds
        // user_places for native check-ins later
        ...(lat != null && lng != null
          ? {
              location: {
                type: "Place",
                name: venue.name,
                latitude: lat,
                longitude: lng,
                ...(where ? { "lifepress:locality": where } : {}),
              },
            }
          : {}),
        "lifepress:service": "swarm",
        "lifepress:verb": "checked-in",
        "lifepress:raw": {
          id: checkin.id,
          venueId: venue.id,
          ...(category ? { category } : {}),
        },
      },
      publishedAt,
      title,
      bodyHtml: bodyParts.join(""),
      url,
      imageUrl,
      tags: [],
    };
  },
};
