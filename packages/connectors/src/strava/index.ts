/**
 * Strava connector: the athlete's own activities via the official API.
 * OAuth (activity:read_all); tokens live on the connection and are
 * refreshed by the TokenBroker. Incremental via the `after` cursor.
 */
import { z } from "zod";
import type { Connector, NormalizedItem, RawEntry } from "../types.ts";

const configSchema = z.object({}).passthrough();

interface StravaActivity {
  id: number;
  name: string;
  type: string; // Run | Ride | Swim | Hike | WeightTraining | ...
  sport_type?: string;
  distance: number; // meters
  moving_time: number; // seconds
  total_elevation_gain?: number;
  start_date: string; // ISO
  private?: boolean;
}

const VERBS: Record<string, string> = {
  Run: "ran",
  TrailRun: "ran",
  VirtualRun: "ran",
  Ride: "rode",
  VirtualRide: "rode",
  GravelRide: "rode",
  MountainBikeRide: "rode",
  Swim: "swam",
  Hike: "hiked",
  Walk: "walked",
};

function fmtDistance(meters: number): string {
  return meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${Math.round(meters)} m`;
}

function fmtDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export const stravaConnector: Connector = {
  service: "strava",
  displayName: "Strava",
  auth: "oauth2",
  configSchema,
  setup: {
    fields: [],
    help: "Connect with the Strava button (OAuth) — no fields to fill. Requires the instance admin to have set STRAVA_CLIENT_ID/SECRET. Imports your activities (runs, rides, etc.).",
  },

  async poll(ctx) {
    const token = await ctx.getFreshToken();
    if (!token) throw new Error("Strava connection has no access token");

    const cursor = typeof ctx.connection.cursor === "number" ? ctx.connection.cursor : 0;
    const params = new URLSearchParams({ per_page: "50" });
    if (cursor > 0) params.set("after", String(cursor));

    const res = await ctx.fetch(`https://www.strava.com/api/v3/athlete/activities?${params}`, {
      headers: { authorization: `Bearer ${token}` },
    });
    if (res.status === 401) throw new Error("Strava token rejected (401)");
    if (!res.ok) throw new Error(`Strava activities fetch failed: HTTP ${res.status}`);

    const activities = (await res.json()) as StravaActivity[];
    const newest = activities.reduce(
      (max, a) => Math.max(max, Math.floor(new Date(a.start_date).getTime() / 1000)),
      cursor,
    );
    return {
      entries: activities.filter((a) => !a.private).map((a) => ({ id: String(a.id), data: a })),
      cursor: newest,
    };
  },

  normalize(entry: RawEntry): NormalizedItem | null {
    const activity = entry.data as StravaActivity;
    const sport = activity.sport_type ?? activity.type;
    const verb = VERBS[sport] ?? "trained";
    const publishedAt = new Date(activity.start_date);
    const url = `https://www.strava.com/activities/${activity.id}`;

    const stats = [
      activity.distance > 0 ? fmtDistance(activity.distance) : null,
      activity.moving_time > 0 ? fmtDuration(activity.moving_time) : null,
      activity.total_elevation_gain ? `${Math.round(activity.total_elevation_gain)}m elev` : null,
    ]
      .filter(Boolean)
      .join(" · ");
    const title = activity.name || `${verb} ${fmtDistance(activity.distance)}`;

    return {
      externalId: String(activity.id),
      verb,
      objectType: "Note",
      as2: {
        "@context": "https://www.w3.org/ns/activitystreams",
        type: "Note",
        name: title,
        content: stats,
        url,
        published: publishedAt.toISOString(),
        "lifepress:service": "strava",
        "lifepress:verb": verb,
        "lifepress:raw": {
          id: activity.id,
          sport,
          distance_m: activity.distance,
          moving_time_s: activity.moving_time,
          elevation_m: activity.total_elevation_gain,
        },
      },
      publishedAt,
      title,
      summaryHtml: stats,
      url,
      tags: [],
    };
  },
};
