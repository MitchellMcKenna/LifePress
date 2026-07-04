/**
 * Server-rendered public pages. Simple template components for M1;
 * the theme override system generalizes these in a later milestone.
 */
import { html, raw } from "hono/html";

export interface ProfileData {
  username: string;
  name: string | null;
  bio: string | null;
  host: string;
  followerCount: number;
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
  native: "✏️",
};

export function layout(title: string, body: unknown) {
  return html`<!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>${title}</title>
        <style>
          :root { color-scheme: light dark; --muted: #71717a; --line: color-mix(in srgb, currentColor 14%, transparent); }
          body { font-family: system-ui, sans-serif; max-width: 42rem; margin: 2.5rem auto; padding: 0 1rem; line-height: 1.6; }
          a { color: inherit; }
          .handle, .meta { color: var(--muted); }
          .meta { font-size: 0.85rem; }
          .empty { color: var(--muted); font-style: italic; margin-top: 2rem; }
          article.item { border-top: 1px solid var(--line); padding: 1rem 0; }
          article.item h3 { margin: 0 0 0.25rem; font-size: 1.05rem; }
          article.item .body { margin: 0.25rem 0; }
          article.item .body img { max-width: 100%; height: auto; border-radius: 6px; }
          article.item img.lead { max-width: 100%; height: auto; border-radius: 6px; margin-top: 0.5rem; }
          nav.pager { margin: 1.5rem 0; }
          header.profile { margin-bottom: 1.5rem; }
          header.profile h1 { margin-bottom: 0.1rem; }
        </style>
      </head>
      <body>
        ${body}
      </body>
    </html>`;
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
  );
}

export function itemPage(p: ProfileData, item: TimelineItem) {
  return layout(
    item.title ?? `${p.name ?? p.username}: ${item.verb}`,
    html`<header class="profile">
        <p class="handle"><a href="/@${p.username}">← ${p.name ?? p.username}</a></p>
      </header>
      ${itemCard(item, p.username)}`,
  );
}
