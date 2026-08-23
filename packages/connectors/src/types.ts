/**
 * The LifePress connector contract — the public plugin API (v1).
 *
 * A connector teaches LifePress how to pull a user's activity from one
 * external service and translate it to ActivityStreams 2.0. Third-party
 * plugins implement this interface and register via the connector registry;
 * treat every exported type here as a semver-stable public API.
 *
 * Connectors do NOT handle: dedup, HTML sanitization, per-connection filters,
 * tag extraction defaults, visibility, or federation. Those belong to the
 * shared ingest pipeline.
 */
import type { z } from "zod";

/** How a connection to this service obtains credentials. */
export type ConnectorAuth =
  /** OAuth 2.0 dance (arctic behind the TokenBroker) */
  | "oauth2"
  /** User-supplied token/API key stored on the connection */
  | "token"
  /** No credentials (public feeds/APIs); config carries e.g. a feed URL */
  | "none";

/**
 * Snapshot of the connection row a connector operates on. Deliberately a
 * subset: connectors never see encrypted token columns or scheduling state
 * they shouldn't touch.
 */
export interface ConnectionState {
  id: string;
  userId: string;
  service: string;
  /** Validated against the connector's configSchema before use */
  config: Record<string, unknown>;
  /** Conditional-GET state from the previous poll */
  etag: string | null;
  lastModified: string | null;
  /** Service-specific incremental cursor (since-id, page token, ...) */
  cursor: unknown;
}

export interface PollContext {
  connection: ConnectionState;
  /**
   * Returns a fresh decrypted access token (refreshing if near expiry), or
   * null for auth: "none" connections.
   */
  getFreshToken(): Promise<string | null>;
  /** Injectable for tests; defaults to global fetch with SSRF guards. */
  fetch: typeof fetch;
}

/** One service-native entry, opaque to everything except its connector. */
export interface RawEntry {
  /** Stable service-native id (item dedup key with user+service) */
  id: string;
  data: unknown;
}

export interface PollResult {
  /** New (or possibly-seen — the pipeline dedups) entries */
  entries: RawEntry[];
  /** Conditional-GET/cursor state to persist for the next poll */
  etag?: string | null;
  lastModified?: string | null;
  cursor?: unknown;
  /** True when the service reported no changes (304 etc.) */
  notModified?: boolean;
  /**
   * Optional server-suggested minimum poll interval in seconds
   * (e.g. GitHub's X-Poll-Interval header).
   */
  minIntervalS?: number;
  /**
   * Optional keys to merge into the connection's config (e.g. caching a
   * resolved account id so later polls skip a lookup).
   */
  configPatch?: Record<string, unknown>;
}

/** A connector's translation of one RawEntry into LifePress's domain. */
export interface NormalizedItem {
  externalId: string;
  /** Domain verb: posted | starred | pushed | released | ran | watched | ... */
  verb: string;
  /** AS2 object type: Note | Article | Video | Image | Page | Event | ... */
  objectType: string;
  /**
   * Full ActivityStreams 2.0 object — the stored source of truth. Preserve
   * raw service data under the `lifepress:` extension context.
   */
  as2: Record<string, unknown>;
  publishedAt: Date;
  // Render-column hints (pipeline may refine them):
  title?: string | null;
  summaryHtml?: string | null;
  bodyHtml?: string | null;
  /** Canonical external permalink */
  url?: string | null;
  imageUrl?: string | null;
  tags?: string[];
  // Reader-destination extras (home-feed items have per-item authors):
  author?: {
    name?: string | null;
    handle?: string | null;
    url?: string | null;
    avatarUrl?: string | null;
  } | null;
  boostedBy?: { name?: string | null; handle?: string | null; url?: string | null } | null;
  /** Service-specific ref enabling like/boost/reply from the Reader */
  interact?: Record<string, unknown> | null;
}

/** A native post prepared for syndication to an external network. */
export interface PublishablePost {
  /** Plain text of the post (html already stripped) */
  text: string;
  title: string | null;
  /** Canonical LifePress permalink (absolute) */
  canonicalUrl: string;
  /** Absolute image URLs with alt text */
  images: Array<{ url: string; alt: string | null }>;
}

export interface PublishContext {
  connection: ConnectionState;
  getFreshToken(): Promise<string | null>;
  fetch: typeof fetch;
}

export interface PublishResult {
  /** Public URL of the syndicated copy */
  url: string;
  /** Service-native id (used for ingest loop prevention) */
  externalId: string;
}

/** One input field the "add connection" form renders for this connector. */
export interface ConnectorSetupField {
  key: string;
  label: string;
  placeholder?: string;
  /** Stored encrypted as the connection's access token (not in config) */
  secret?: boolean;
  required?: boolean;
}

/** UI setup metadata: form fields + collapsible help. Plugin authors ship their own. */
export interface ConnectorSetup {
  fields: ConnectorSetupField[];
  /** Short markdown-ish instructions, shown collapsed by default */
  help?: string;
  /** "Learn more" / where-to-get-it link */
  helpUrl?: string;
}

export interface Connector {
  /** Registry key and `connections.service` value. Lowercase slug. */
  service: string;
  /** Human name shown in the "add connection" UI */
  displayName: string;
  auth: ConnectorAuth;
  /** Validates `connections.config` for this service */
  configSchema: z.ZodType;
  /** Form fields + setup help for the "add connection" UI */
  setup?: ConnectorSetup;
  /** Fetch new raw entries since the persisted cursor state. */
  poll(ctx: PollContext): Promise<PollResult>;
  /**
   * Translate one raw entry. Return null to skip it (not an error).
   * Must be pure: no fetching.
   */
  normalize(entry: RawEntry, connection: ConnectionState): NormalizedItem | null;
  /**
   * Optional POSSE capability: syndicate a native post to this service.
   * Present = the service can appear as a crosspost target (when the
   * connection holds a credential).
   */
  publish?(ctx: PublishContext, post: PublishablePost): Promise<PublishResult>;
}

/**
 * Zod object schemas strip unknown keys, so handing a connector's parsed output
 * straight to storage silently drops config kept OUTSIDE the connector schema —
 * `filters` above all. Keep the validated fields, preserve everything else the
 * caller sent.
 */
export function mergeValidatedConfig(
  raw: Record<string, unknown>,
  parsed: Record<string, unknown> | undefined,
): Record<string, unknown> {
  return { ...raw, ...(parsed ?? {}) };
}
