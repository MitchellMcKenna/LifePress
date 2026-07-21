import { blueskyConnector } from "./bluesky/index.ts";
import { githubConnector } from "./github/index.ts";
import { hackernewsConnector } from "./hackernews/index.ts";
import { mastodonConnector } from "./mastodon/index.ts";
import { redditConnector } from "./reddit/index.ts";
import { registerConnector } from "./registry.ts";
import { rssConnector } from "./rss/index.ts";
import { stravaConnector } from "./strava/index.ts";
import { swarmConnector } from "./swarm/index.ts";
import { youtubeConnector } from "./youtube/index.ts";

export * from "./crosspost.ts";
export { buildOpml, type OpmlFeed, parseOpmlFeeds } from "./feeds/opml.ts";
export * from "./registry.ts";
export * from "./types.ts";
export {
  blueskyConnector,
  githubConnector,
  hackernewsConnector,
  mastodonConnector,
  redditConnector,
  rssConnector,
  stravaConnector,
  swarmConnector,
  youtubeConnector,
};

/** Register the built-in connectors. Idempotent-unsafe: call once at boot. */
export function registerBuiltinConnectors(): void {
  registerConnector(rssConnector);
  registerConnector(githubConnector);
  registerConnector(stravaConnector);
  registerConnector(mastodonConnector);
  registerConnector(blueskyConnector);
  registerConnector(hackernewsConnector);
  registerConnector(redditConnector);
  registerConnector(youtubeConnector);
}
