import { describe, expect, it } from "vitest";
import { z } from "zod";
import { mergeValidatedConfig, rssConnector } from "../src/index.ts";

describe("mergeValidatedConfig", () => {
  // Regression: every saved title filter was silently discarded, because the
  // connector's parsed output replaced the whole config object.
  it("keeps config keys the connector schema does not declare", () => {
    const raw = {
      feed_url: "https://torrentfreak.com/feed/",
      filters: { title_regex: "Most (Pirated|Torrented) Movies" },
    };
    const parsed = rssConnector.configSchema.parse(raw) as Record<string, unknown>;

    // the bug in one line: zod drops what the schema doesn't declare
    expect(parsed).not.toHaveProperty("filters");

    const merged = mergeValidatedConfig(raw, parsed);
    expect(merged.filters).toEqual({ title_regex: "Most (Pirated|Torrented) Movies" });
    expect(merged.feed_url).toBe("https://torrentfreak.com/feed/");
  });

  it("lets validated values win over the raw ones", () => {
    const parsed = z.object({ feed_url: z.string() }).parse({ feed_url: "validated" });
    expect(mergeValidatedConfig({ feed_url: "raw", extra: 1 }, parsed)).toEqual({
      feed_url: "validated",
      extra: 1,
    });
  });
});
