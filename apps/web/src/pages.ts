/**
 * Server-rendered public pages. Simple template components for M1;
 * the theme override system generalizes these in a later milestone.
 */
import { html, raw } from "hono/html";
import { groupTimeline, type TimelineNode } from "./grouping.ts";
import type { FeaturedSource } from "./timeline.ts";

export interface ProfileData {
  username: string;
  name: string | null;
  bio: string | null;
  /** Canonical fediverse host (always the apex, never a custom domain) */
  host: string;
  followerCount: number;
  themeCss: string;
  /** Burst-grouping preference (owner setting) */
  grouping: boolean;
  /** Featured source driving the pinned-latest hero (owner setting) */
  featured: FeaturedSource;
  /** Set when served on a custom/vanity domain: the canonical apex profile URL */
  canonicalUrl?: string;
}

export interface TimelineItem {
  publicId: string;
  service: string;
  verb: string;
  objectType: string;
  title: string | null;
  bodyHtml: string | null;
  summaryHtml: string | null;
  url: string | null;
  imageUrl: string | null;
  publishedAt: Date;
}

const SERVICE_ICONS: Record<string, string> = {
  github: "⌨️",
  rss: "📰",
  strava: "🏃",
  youtube: "📺",
  mastodon: "🐘",
  bluesky: "🦋",
  letterboxd: "🎬",
  hackernews: "🟧",
  reddit: "👽",
  native: "✏️",
  // Historical services (LifePress 1.0 archive import)
  twitter: "🐦",
  swarm: "📍",
  instagram: "📸",
  flickr: "📷",
  vimeo: "🎞️",
  goodreads: "📚",
  delicious: "🔖",
  lastfm: "🎵",
  blipfm: "🎵",
  digg: "📰",
  disqus: "💬",
  dribbble: "🏀",
  yelp: "🍔",
  blog: "📝",
};

export function layout(title: string, body: unknown, themeCss: string, headExtra?: unknown) {
  return html`<!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>${title}</title>
        ${headExtra ?? ""}
        <style>
          ${raw(themeCss)}
        </style>
      </head>
      <body>
        ${body}
      </body>
    </html>`;
}

/** Canonical + rel-me links for pages served on a custom/vanity domain, so
 * the AP identity (on the apex) stays authoritative and Mastodon rel-me
 * verification points at the real profile. */
function canonicalHead(p: ProfileData): unknown {
  if (!p.canonicalUrl) return "";
  return html`<link rel="canonical" href="${p.canonicalUrl}" />
    <link rel="me" href="${p.canonicalUrl}" />`;
}

function itemCard(item: TimelineItem, username: string) {
  const icon = SERVICE_ICONS[item.service] ?? "🔗";
  const date = item.publishedAt.toISOString().slice(0, 10);
  const permalink = `/@${username}/items/${item.publicId}`;
  // Notes render their body; titled items render as a headline card
  const headline = item.title
    ? html`<h3>${icon} <a href="${item.url ?? permalink}" rel="noopener">${item.title}</a></h3>`
    : html`<h3>${icon}</h3>`;
  const body =
    !item.title && item.bodyHtml
      ? html`<div class="body">${raw(item.bodyHtml)}</div>`
      : item.summaryHtml && item.service !== "github"
        ? html`<div class="body">${raw(item.summaryHtml)}</div>`
        : "";
  const showLeadImage = item.imageUrl && (item.title || item.verb === "photo");
  return html`<article class="item">
    ${headline} ${body}
    ${showLeadImage ? html`<img class="lead" src="${item.imageUrl}" alt="" loading="lazy" />` : ""}
    <p class="meta">
      <a href="${permalink}">${date}</a> · ${item.verb} · via
      <a href="/@${username}/service/${item.service}">${item.service}</a>
    </p>
  </article>`;
}

/** Plural noun for a group's verb, e.g. pushed → "pushes". */
const VERB_NOUN: Record<string, string> = {
  posted: "posts",
  pushed: "pushes",
  listened: "tracks",
  "checked-in": "check-ins",
  starred: "stars",
  bookmarked: "bookmarks",
  liked: "likes",
  commented: "comments",
  read: "reads",
  reviewed: "reviews",
  watched: "videos",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function dayLabel(d: Date): string {
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()] ?? ""} ${d.getUTCFullYear()}`;
}

/** A folded burst: native <details> so it expands with zero client JS. */
function groupCard(node: Extract<TimelineNode, { kind: "group" }>, username: string) {
  const icon = SERVICE_ICONS[node.service] ?? "🔗";
  const noun = VERB_NOUN[node.verb] ?? `${node.verb} items`;
  return html`<details class="lp-group">
    <summary>
      <span class="lp-group-icon">${icon}</span>
      <span class="lp-group-count">${node.items.length} ${noun}</span>
      <span class="meta"> · ${dayLabel(node.day)} · ${node.service}</span>
    </summary>
    ${node.items.map((item) => itemCard(item, username))}
  </details>`;
}

/** The featured pinned-latest item, shown above the stream. */
function pinnedCard(item: TimelineItem, username: string) {
  return html`<div class="lp-pinned">
    <p class="lp-pinned-label">📌 Pinned</p>
    ${itemCard(item, username)}
  </div>`;
}

/** A compact card in the Featured shelf (sidebar/carousel). */
function shelfCard(item: TimelineItem, username: string) {
  const icon = SERVICE_ICONS[item.service] ?? "🔗";
  const date = item.publishedAt.toISOString().slice(0, 10);
  const permalink = `/@${username}/items/${item.publicId}`;
  return html`<a class="lp-shelf-card" href="${item.url ?? permalink}">
    ${item.imageUrl ? html`<img src="${item.imageUrl}" alt="" loading="lazy" />` : ""}
    <span class="lp-shelf-title">${icon} ${item.title ?? item.verb}</span>
    <span class="meta">${date}</span>
  </a>`;
}

export function profilePage(
  p: ProfileData,
  items: TimelineItem[],
  opts: {
    nextCursor?: string | null;
    filterService?: string;
    group?: boolean;
    pinned?: TimelineItem | null;
    featuredItems?: TimelineItem[];
  } = {},
) {
  const pinnedId = opts.pinned?.publicId;
  const streamItems = pinnedId ? items.filter((i) => i.publicId !== pinnedId) : items;
  const nodes: TimelineNode[] = opts.group
    ? groupTimeline(streamItems)
    : streamItems.map((item) => ({ kind: "item", item }));
  const shelf = opts.featuredItems ?? [];

  const stream = html`
    ${opts.pinned ? pinnedCard(opts.pinned, p.username) : ""}
    ${streamItems.length === 0 && !opts.pinned ? html`<p class="empty">Nothing here yet.</p>` : ""}
    ${nodes.map((node) =>
      node.kind === "group" ? groupCard(node, p.username) : itemCard(node.item, p.username),
    )}
    ${
      opts.nextCursor
        ? html`<nav class="pager"><a href="?before=${opts.nextCursor}">Older →</a></nav>`
        : ""
    }`;

  return layout(
    p.name ?? p.username,
    html`<header class="profile">
        <h1><a href="/@${p.username}">${p.name ?? p.username}</a></h1>
        <p class="handle">
          @${p.username}@${p.host} · ${p.followerCount} follower${p.followerCount === 1 ? "" : "s"}
          ${opts.filterService ? html` · filtering: ${opts.filterService}` : ""}
        </p>
        ${p.bio ? html`<p>${p.bio}</p>` : ""}
      </header>
      ${
        shelf.length > 0
          ? html`<div class="lp-page">
              <aside class="lp-shelf-wrap">
                <p class="lp-shelf-label">Featured</p>
                <div class="lp-shelf">${shelf.map((item) => shelfCard(item, p.username))}</div>
              </aside>
              <main>${stream}</main>
            </div>`
          : stream
      }`,
    p.themeCss,
    canonicalHead(p),
  );
}

export interface SyndicationLink {
  service: string;
  url: string;
}

export function itemPage(p: ProfileData, item: TimelineItem, syndications: SyndicationLink[] = []) {
  return layout(
    item.title ?? `${p.name ?? p.username}: ${item.verb}`,
    html`<header class="profile">
        <p class="handle"><a href="/@${p.username}">← ${p.name ?? p.username}</a></p>
      </header>
      ${itemCard(item, p.username)}
      ${
        syndications.length > 0
          ? html`<p class="meta">
              Also on:
              ${syndications.map(
                (s) =>
                  html` <a class="u-syndication" rel="syndication" href="${s.url}">${s.service}</a>`,
              )}
            </p>`
          : ""
      }`,
    p.themeCss,
    canonicalHead(p),
  );
}
