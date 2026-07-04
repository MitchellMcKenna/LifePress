/**
 * Outbound site feed: the aggregated timeline as RSS 2.0 (LifePress 1.0 parity).
 */
import { generateRssFeed } from "feedsmith";
import type { ProfileData, TimelineItem } from "./pages.ts";

export function siteRss(profile: ProfileData, items: TimelineItem[], publicUrl: string): string {
  const profileUrl = `${publicUrl}/@${profile.username}`;
  return generateRssFeed({
    title: `${profile.name ?? profile.username} — LifePress`,
    link: profileUrl,
    description: profile.bio ?? `Activity stream of @${profile.username}@${profile.host}`,
    generator: "LifePress 2.0",
    items: items.map((item) => ({
      title: item.title ?? `${item.verb} via ${item.service}`,
      link: item.url ?? `${profileUrl}/items/${item.publicId}`,
      guid: { value: `${profileUrl}/items/${item.publicId}`, isPermaLink: true },
      pubDate: item.publishedAt,
      description: item.bodyHtml ?? item.summaryHtml ?? item.title ?? "",
      categories: [{ name: item.service }],
    })),
  });
}
