/**
 * Map LifePress 1.0 (Sweetcron/CodeIgniter) `items` rows to v2 ingest items.
 *
 * v1 stored each aggregated entry as an `items` row (item_date unix, HTML
 * item_content, item_title, item_permalink) tied to a `feeds` row whose
 * `feed_domain` implies the source service. The serialized SimplePie blobs
 * (item_data/feed_data) are deliberately ignored — the render columns carry
 * everything the timeline needs.
 */

import type { IngestItem } from "@lifepress/core";
import { sanitizeRemoteHtml } from "@lifepress/core";

/** One row of the v1 export (items LEFT JOIN feeds). */
export interface V1Row {
  id: number;
  /** unix seconds */
  date: number;
  title: string | null;
  content: string | null;
  permalink: string | null;
  feed_domain: string | null;
}

interface ServiceMapping {
  service: string;
  verb: string;
  objectType: string;
}

/** feed_domain → v2 service/verb/objectType. Slugs align with v2 connectors
 * where one exists (swarm, youtube, github, reddit, mastodon). */
const DOMAIN_MAP: Record<string, ServiceMapping> = {
  "twitter.com": { service: "twitter", verb: "posted", objectType: "Note" },
  "twitpic.com": { service: "twitter", verb: "photo", objectType: "Image" },
  "foursquare.com": { service: "swarm", verb: "checked-in", objectType: "Note" },
  "brightkite.com": { service: "brightkite", verb: "checked-in", objectType: "Note" },
  "youtube.com": { service: "youtube", verb: "posted", objectType: "Video" },
  "vimeo.com": { service: "vimeo", verb: "posted", objectType: "Video" },
  "github.com": { service: "github", verb: "posted", objectType: "Note" },
  "instagram.com": { service: "instagram", verb: "photo", objectType: "Image" },
  "flickr.com": { service: "flickr", verb: "photo", objectType: "Image" },
  "dribbble.com": { service: "dribbble", verb: "photo", objectType: "Image" },
  "picasaweb.google.com": { service: "picasa", verb: "photo", objectType: "Image" },
  "blip.fm": { service: "blipfm", verb: "listened", objectType: "Note" },
  "ws.audioscrobbler.com": { service: "lastfm", verb: "listened", objectType: "Note" },
  "delicious.com": { service: "delicious", verb: "bookmarked", objectType: "Page" },
  "mento.info": { service: "mento", verb: "bookmarked", objectType: "Page" },
  "instapaper.com": { service: "instapaper", verb: "bookmarked", objectType: "Page" },
  "digg.com": { service: "digg", verb: "liked", objectType: "Page" },
  "reddit.com": { service: "reddit", verb: "posted", objectType: "Note" },
  "stackoverflow.com": { service: "stackoverflow", verb: "posted", objectType: "Note" },
  "goodreads.com": { service: "goodreads", verb: "read", objectType: "Note" },
  "yelp.com": { service: "yelp", verb: "reviewed", objectType: "Note" },
  "disqus.com": { service: "disqus", verb: "commented", objectType: "Note" },
  "getsatisfaction.com": { service: "getsatisfaction", verb: "commented", objectType: "Note" },
  "friendfeed.com": { service: "friendfeed", verb: "posted", objectType: "Note" },
  "facebook.com": { service: "facebook", verb: "posted", objectType: "Note" },
  "mas.to": { service: "mastodon", verb: "posted", objectType: "Note" },
  "beforethecharts.com": { service: "blog", verb: "posted", objectType: "Article" },
};

/** Fallback service slug for domains not in the map (long tail). */
export function fallbackService(domain: string | null): string {
  if (!domain) return "web";
  const bare = domain.replace(/^www\./, "");
  const label = bare.split(".")[0];
  return label && label.length > 1 ? label : "web";
}

function resolveMapping(domain: string | null): ServiceMapping {
  if (domain && DOMAIN_MAP[domain]) return DOMAIN_MAP[domain];
  return { service: fallbackService(domain), verb: "posted", objectType: "Note" };
}

/** First <img src> in the HTML, if it's a web URL — used as the lead image. */
export function firstImage(html: string | null): string | null {
  if (!html) return null;
  const m = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  const src = m?.[1];
  return src && /^https?:\/\//i.test(src) ? src : null;
}

function clean(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

/**
 * Map one v1 row to an IngestItem. Returns null for rows that can't live on a
 * timeline (no usable date, or empty of both title and content).
 */
export function mapV1Row(row: V1Row): IngestItem | null {
  if (!row.date || row.date <= 0) return null;
  const publishedAt = new Date(row.date * 1000);
  if (Number.isNaN(publishedAt.getTime())) return null;

  const { service, verb, objectType } = resolveMapping(row.feed_domain);
  const title = clean(row.title);
  const bodyHtml = sanitizeRemoteHtml(clean(row.content));
  const url = clean(row.permalink);
  if (!title && !bodyHtml && !url) return null;

  const imageUrl = firstImage(bodyHtml);

  const as2: Record<string, unknown> = {
    "@context": "https://www.w3.org/ns/activitystreams",
    type: objectType,
    published: publishedAt.toISOString(),
    "lifepress:importedFrom": "lifepress-v1",
    "lifepress:v1Id": row.id,
    "lifepress:service": service,
  };
  if (title) as2.name = title;
  if (bodyHtml) as2.content = bodyHtml;
  if (url) as2.url = url;

  return {
    externalId: `v1:${row.id}`,
    verb,
    objectType,
    as2,
    publishedAt,
    title,
    bodyHtml,
    url,
    imageUrl,
  };
}

/** Service slug for a row without doing the full map (for reporting/tallies). */
export function serviceFor(domain: string | null): string {
  return resolveMapping(domain).service;
}
