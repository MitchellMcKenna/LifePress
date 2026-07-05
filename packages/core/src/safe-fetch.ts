/**
 * SSRF-guarded fetch for user-supplied URLs (feed URLs, instance hosts,
 * unfurl targets). Two layers:
 *  1. A undici Agent whose connect-time DNS lookup rejects private/reserved
 *     addresses — immune to DNS rebinding (the check happens at connect).
 *  2. A manual redirect loop that re-validates every hop's URL (protocol +
 *     IP-literal check), since agents can't see redirect targets up front.
 *
 * Dev instances (http:// PUBLIC_URL) pass allowPrivate to keep loopback
 * testing working; production keeps full protection.
 */
import { lookup as dnsLookup } from "node:dns";
import { isIP } from "node:net";
import { Agent, fetch as undiciFetch } from "undici";

const MAX_REDIRECTS = 5;

export function isPrivateIp(ip: string): boolean {
  if (isIP(ip) === 4) {
    const parts = ip.split(".").map(Number);
    const [a = 0, b = 0] = parts;
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 100 && b >= 64 && b <= 127) || // CGNAT
      (a === 169 && b === 254) || // link-local / cloud metadata
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 192 && b === 0) ||
      (a === 198 && (b === 18 || b === 19)) ||
      a >= 224 // multicast + reserved
    );
  }
  const v6 = ip.toLowerCase();
  return v6 === "::" ||
    v6 === "::1" ||
    v6.startsWith("fc") ||
    v6.startsWith("fd") || // unique local
    v6.startsWith("fe8") ||
    v6.startsWith("fe9") ||
    v6.startsWith("fea") ||
    v6.startsWith("feb") || // link-local
    v6.startsWith("::ffff:") // v4-mapped — recheck the embedded v4
    ? v6.startsWith("::ffff:")
      ? isPrivateIp(v6.slice(7))
      : true
    : false;
}

function assertSafeUrl(url: URL): void {
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error(`Blocked non-http(s) URL: ${url.protocol}//`);
  }
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (isIP(host) && isPrivateIp(host)) {
    throw new Error(`Blocked private address: ${host}`);
  }
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".internal")) {
    throw new Error(`Blocked internal hostname: ${host}`);
  }
}

/** Agent whose DNS resolution refuses private addresses at connect time. */
function createGuardedAgent(): Agent {
  return new Agent({
    connect: {
      // biome-ignore lint/suspicious/noExplicitAny: undici lookup signature
      lookup(hostname: string, options: any, callback: any) {
        dnsLookup(hostname, { ...options, all: true }, (err, addresses) => {
          if (err) return callback(err);
          const list = Array.isArray(addresses)
            ? addresses
            : [{ address: addresses as unknown as string, family: 4 }];
          for (const entry of list) {
            if (isPrivateIp(entry.address)) {
              return callback(new Error(`Blocked private address for ${hostname}`));
            }
          }
          callback(null, options.all ? list : list[0]?.address, list[0]?.family);
        });
      },
    },
    headersTimeout: 15_000,
    bodyTimeout: 30_000,
  });
}

export function createSafeFetch(opts: { allowPrivate?: boolean } = {}): typeof fetch {
  if (opts.allowPrivate) return fetch;
  const agent = createGuardedAgent();

  return (async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    let url = new URL(
      typeof input === "string" ? input : input instanceof URL ? input.href : input.url,
    );
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      assertSafeUrl(url);
      let res: Response;
      try {
        res = (await undiciFetch(url.href, {
          // biome-ignore lint/suspicious/noExplicitAny: undici/lib.dom type gap
          ...(init as any),
          dispatcher: agent,
          redirect: "manual",
        })) as unknown as Response;
      } catch (err) {
        // undici wraps connect-time guard errors as "fetch failed"; surface ours
        const cause = (err as { cause?: unknown }).cause;
        if (cause instanceof Error && cause.message.includes("Blocked")) throw cause;
        throw err;
      }
      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get("location");
        if (!location) return res;
        url = new URL(location, url);
        continue;
      }
      return res;
    }
    throw new Error(`Too many redirects (>${MAX_REDIRECTS})`);
  }) as typeof fetch;
}

/** Pre-flight for libraries that fetch internally (e.g. unfurl): resolves the
 * host and throws if it lands on a private address. */
export async function assertResolvesPublic(rawUrl: string): Promise<void> {
  const url = new URL(rawUrl);
  assertSafeUrl(url);
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (isIP(host)) return; // literal already checked
  const { promises } = await import("node:dns");
  const addresses = await promises.lookup(host, { all: true });
  for (const entry of addresses) {
    if (isPrivateIp(entry.address)) throw new Error(`Blocked private address for ${host}`);
  }
}
