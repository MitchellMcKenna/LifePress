/**
 * Server-rendered public pages. Simple template components for M1;
 * the theme override system generalizes these in a later milestone.
 */
import { html, raw } from "hono/html";

export interface ProfileData {
  username: string;
  name: string | null;
  bio: string | null;
  /** Canonical fediverse host (always the apex, never a custom domain) */
  host: string;
  followerCount: number;
  themeCss: string;
  /** Set when served on a custom/vanity domain: the canonical apex profile URL */
  canonicalUrl?: string;
}

export interface TimelineItem {
  publicId: string;
  service: string;
  verb: string;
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

export function profilePage(
  p: ProfileData,
  items: TimelineItem[],
  opts: { nextCursor?: string | null; filterService?: string } = {},
) {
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
      ${items.length === 0 ? html`<p class="empty">Nothing here yet.</p>` : ""}
      ${items.map((item) => itemCard(item, p.username))}
      ${
        opts.nextCursor
          ? html`<nav class="pager"><a href="?before=${opts.nextCursor}">Older →</a></nav>`
          : ""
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
