import { githubConnector } from "./github/index.ts";
import { registerConnector } from "./registry.ts";
import { rssConnector } from "./rss/index.ts";

export * from "./registry.ts";
export * from "./types.ts";
export { githubConnector, rssConnector };

/** Register the built-in connectors. Idempotent-unsafe: call once at boot. */
export function registerBuiltinConnectors(): void {
  registerConnector(rssConnector);
  registerConnector(githubConnector);
}
