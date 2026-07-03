/**
 * TokenBroker — the abstraction over arctic (and any future OAuth client).
 * Owns: authorization URLs, code exchange, and refresh-with-rotation for
 * connector tokens. Swapping arctic out is a change to this file only.
 */

import { connections, type Database } from "@lifepress/db";
import { Strava } from "arctic";
import { eq } from "drizzle-orm";
import type { Config } from "./config.ts";
import { decryptSecretToString, encryptSecret } from "./crypto.ts";

export interface TokenSet {
  accessToken: string;
  refreshToken: string | null;
  expiresAt: Date | null;
}

export interface OAuthProvider {
  service: string;
  createAuthorizationURL(state: string): URL;
  exchangeCode(code: string): Promise<TokenSet>;
  refresh(refreshToken: string): Promise<TokenSet>;
}

export type TokenBroker = Map<string, OAuthProvider>;

export function createTokenBroker(config: Config): TokenBroker {
  const broker: TokenBroker = new Map();

  if (config.STRAVA_CLIENT_ID && config.STRAVA_CLIENT_SECRET) {
    const strava = new Strava(
      config.STRAVA_CLIENT_ID,
      config.STRAVA_CLIENT_SECRET,
      `${config.PUBLIC_URL}/auth/connect/strava/callback`,
    );
    broker.set("strava", {
      service: "strava",
      createAuthorizationURL: (state) =>
        strava.createAuthorizationURL(state, ["activity:read_all"]),
      exchangeCode: async (code) => toTokenSet(await strava.validateAuthorizationCode(code)),
      refresh: async (refreshToken) => toTokenSet(await strava.refreshAccessToken(refreshToken)),
    });
  }

  return broker;
}

function toTokenSet(tokens: {
  accessToken(): string;
  hasRefreshToken(): boolean;
  refreshToken(): string;
  accessTokenExpiresAt(): Date;
}): TokenSet {
  let expiresAt: Date | null = null;
  try {
    expiresAt = tokens.accessTokenExpiresAt();
  } catch {
    // provider did not return expiry
  }
  return {
    accessToken: tokens.accessToken(),
    refreshToken: tokens.hasRefreshToken() ? tokens.refreshToken() : null,
    expiresAt,
  };
}

const REFRESH_MARGIN_MS = 5 * 60 * 1000;

interface TokenColumns {
  id: string;
  service: string;
  accessTokenEnc: Buffer | null;
  refreshTokenEnc: Buffer | null;
  tokenExpiresAt: Date | null;
}

/**
 * Returns a valid decrypted access token for a connection, refreshing (and
 * persisting rotated tokens — Strava rotates refresh tokens) when the stored
 * one expires within 5 minutes. Marks the connection reauth_required and
 * throws if refresh fails.
 */
export async function getFreshAccessToken(
  db: Database,
  config: Config,
  broker: TokenBroker,
  row: TokenColumns,
): Promise<string | null> {
  if (!row.accessTokenEnc) return null;
  const secret = config.LIFEPRESS_SECRET;

  const expiresSoon =
    row.tokenExpiresAt != null && row.tokenExpiresAt.getTime() - Date.now() < REFRESH_MARGIN_MS;
  if (!expiresSoon) return decryptSecretToString(row.accessTokenEnc, secret);

  const provider = broker.get(row.service);
  const refreshToken = row.refreshTokenEnc
    ? decryptSecretToString(row.refreshTokenEnc, secret)
    : null;
  if (!provider || !refreshToken) {
    // Expired with no way to refresh: surface for re-auth
    await db
      .update(connections)
      .set({ status: "reauth_required", updatedAt: new Date() })
      .where(eq(connections.id, row.id));
    throw new Error(`Connection ${row.id} (${row.service}) requires re-authorization`);
  }

  try {
    const fresh = await provider.refresh(refreshToken);
    await db
      .update(connections)
      .set({
        accessTokenEnc: encryptSecret(fresh.accessToken, secret),
        // Persist rotation; keep the old refresh token if none returned
        ...(fresh.refreshToken
          ? { refreshTokenEnc: encryptSecret(fresh.refreshToken, secret) }
          : {}),
        tokenExpiresAt: fresh.expiresAt,
        updatedAt: new Date(),
      })
      .where(eq(connections.id, row.id));
    return fresh.accessToken;
  } catch (err) {
    await db
      .update(connections)
      .set({ status: "reauth_required", updatedAt: new Date() })
      .where(eq(connections.id, row.id));
    throw new Error(
      `Token refresh failed for connection ${row.id} (${row.service}): ${err instanceof Error ? err.message : err}`,
    );
  }
}
