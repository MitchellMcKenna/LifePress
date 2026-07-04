import { describe, expect, it } from "vitest";
import { createSafeFetch, isPrivateIp } from "./safe-fetch.ts";

describe("isPrivateIp", () => {
  it.each([
    "127.0.0.1",
    "10.1.2.3",
    "172.16.0.1",
    "172.31.255.255",
    "192.168.1.1",
    "169.254.169.254", // cloud metadata
    "100.64.0.1",
    "0.0.0.0",
    "224.0.0.1",
    "::1",
    "fd12::1",
    "fe80::1",
    "::ffff:192.168.1.1",
  ])("blocks %s", (ip) => {
    expect(isPrivateIp(ip)).toBe(true);
  });

  it.each([
    "8.8.8.8",
    "104.236.45.119",
    "1.1.1.1",
    "2606:4700:4700::1111",
    "::ffff:8.8.8.8",
  ])("allows %s", (ip) => {
    expect(isPrivateIp(ip)).toBe(false);
  });
});

describe("createSafeFetch", () => {
  const safeFetch = createSafeFetch();

  it("blocks private IP literals", async () => {
    await expect(safeFetch("http://169.254.169.254/latest/meta-data/")).rejects.toThrow(
      /Blocked private address/,
    );
    await expect(safeFetch("http://127.0.0.1:5432/")).rejects.toThrow(/Blocked private/);
    await expect(safeFetch("http://[::1]:6379/")).rejects.toThrow(/Blocked private/);
  });

  it("blocks localhost and internal hostnames", async () => {
    await expect(safeFetch("http://localhost:3000/")).rejects.toThrow(/Blocked internal/);
    await expect(safeFetch("http://db.internal/")).rejects.toThrow(/Blocked internal/);
  });

  it("blocks non-http schemes", async () => {
    await expect(safeFetch("file:///etc/passwd")).rejects.toThrow(/non-http/);
    await expect(safeFetch("ftp://example.com/")).rejects.toThrow(/non-http/);
  });

  it("blocks hostnames that resolve to private addresses (connect-time guard)", async () => {
    // localtest.me and friends resolve to 127.0.0.1; use a hosts-style guarantee
    // via the agent lookup: any hostname resolving private must be refused.
    await expect(safeFetch("http://localtest.me/")).rejects.toThrow(/Blocked|ENOTFOUND|EAI_AGAIN/);
  });

  it("allowPrivate returns plain fetch (dev mode)", () => {
    expect(createSafeFetch({ allowPrivate: true })).toBe(fetch);
  });
});
