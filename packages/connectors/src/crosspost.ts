/**
 * Shared crosspost text rendering — the micro.blog rule:
 * full native text when it fits the network limit, truncate + canonical
 * link when it doesn't (or when the post is titled).
 */
import type { PublishablePost } from "./types.ts";

export function htmlToText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>\s*<p[^>]*>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&nbsp;", " ")
    .replaceAll("&amp;", "&")
    .trim();
}

/**
 * Render post text for a network with the given character limit.
 * Returns the text and whether the canonical link was appended.
 */
export function renderForLimit(
  post: PublishablePost,
  limit: number,
): { text: string; linked: boolean } {
  // Titled posts always link back (they're "articles", not notes)
  if (post.title) {
    const suffix = ` ${post.canonicalUrl}`;
    const room = limit - suffix.length;
    const title = post.title.length > room ? `${post.title.slice(0, room - 1)}…` : post.title;
    return { text: `${title}${suffix}`, linked: true };
  }
  if ([...post.text].length <= limit) {
    return { text: post.text, linked: false };
  }
  const suffix = `… ${post.canonicalUrl}`;
  const room = Math.max(limit - suffix.length, 1);
  return { text: `${[...post.text].slice(0, room).join("")}${suffix}`, linked: true };
}
