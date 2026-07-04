import { blueskyConnector } from "./bluesky/index.ts";
import { githubConnector } from "./github/index.ts";
import { mastodonConnector } from "./mastodon/index.ts";
import { registerConnector } from "./registry.ts";
import { rssConnector } from "./rss/index.ts";
import { stravaConnector } from "./strava/index.ts";

export * from "./registry.ts";
export * from "./types.ts";
export { blueskyConnector, githubConnector, mastodonConnector, rssConnector, stravaConnector };

/** Register the built-in connectors. Idempotent-unsafe: call once at boot. */
export function registerBuiltinConnectors(): void {
  registerConnector(rssConnector);
  registerConnector(githubConnector);
  registerConnector(stravaConnector);
  registerConnector(mastodonConnector);
  registerConnector(blueskyConnector);
}
