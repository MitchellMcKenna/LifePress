/**
 * Minimal server-rendered pages for M0. Replaced by the hono/jsx theme
 * system in M1.
 */
import { html } from "hono/html";

export interface ProfileData {
  username: string;
  name: string | null;
  bio: string | null;
  host: string;
  followerCount: number;
}

export function layout(title: string, body: unknown) {
  return html`<!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>${title}</title>
        <style>
          :root { color-scheme: light dark; }
          body { font-family: system-ui, sans-serif; max-width: 40rem; margin: 3rem auto; padding: 0 1rem; line-height: 1.6; }
          .handle { color: gray; }
          .empty { color: gray; font-style: italic; margin-top: 2rem; }
        </style>
      </head>
      <body>
        ${body}
      </body>
    </html>`;
}

export function profilePage(p: ProfileData) {
  return layout(
    p.name ?? p.username,
    html`<h1>${p.name ?? p.username}</h1>
      <p class="handle">@${p.username}@${p.host} · ${p.followerCount} follower${
        p.followerCount === 1 ? "" : "s"
      }</p>
      ${p.bio ? html`<p>${p.bio}</p>` : ""}
      <p class="empty">No items yet — the stream starts in M1.</p>`,
  );
}
