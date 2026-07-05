/**
 * Remote actor resolution for the Reader: handle/URL → actor profile.
 * Uses a SIGNED document loader so authorized-fetch instances answer.
 */
import type { Federation } from "@fedify/fedify";
import { isActor } from "@fedify/fedify/vocab";
import { sanitizeRemoteHtml } from "@lifepress/core";
import type { Config } from "@lifepress/core/config";
import type { FedContextData } from "./federation.ts";

export interface ResolvedActor {
  actorUri: string;
  handle: string | null;
  name: string | null;
  summaryHtml: string | null;
  avatarUrl: string | null;
  url: string;
  inboxUrl: string;
  sharedInboxUrl: string | null;
}

/**
 * Resolve `query` (@user@host, user@host, acct: URI, or https URL) to an
 * actor profile, fetching as `username`'s signed identity.
 */
export async function resolveActor(
  fed: Federation<FedContextData>,
  config: Config,
  username: string,
  query: string,
): Promise<ResolvedActor | null> {
  const ctx = fed.createContext(new URL(config.PUBLIC_URL), null);
  const documentLoader = await ctx.getDocumentLoader({ identifier: username });
  let object: Awaited<ReturnType<typeof ctx.lookupObject>>;
  try {
    object = await ctx.lookupObject(query.trim(), { documentLoader });
  } catch {
    return null;
  }
  if (!object || !isActor(object) || object.id == null || object.inboxId == null) return null;

  let avatarUrl: string | null = null;
  try {
    const icon = await object.getIcon({ documentLoader });
    const iconUrl = icon?.url;
    avatarUrl = iconUrl instanceof URL ? iconUrl.href : (iconUrl?.href?.toString() ?? null);
  } catch {
    // avatar is cosmetic
  }
  const sharedInboxUrl = object.endpoints?.sharedInbox?.href ?? null;

  return {
    actorUri: object.id.href,
    handle: object.preferredUsername
      ? `@${object.preferredUsername.toString()}@${object.id.host}`
      : null,
    name: object.name?.toString() ?? null,
    summaryHtml: sanitizeRemoteHtml(object.summary?.toString() ?? null),
    avatarUrl,
    url: object.url instanceof URL ? object.url.href : object.id.href,
    inboxUrl: object.inboxId.href,
    sharedInboxUrl,
  };
}
