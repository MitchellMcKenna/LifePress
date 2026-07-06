/**
 * TokenBroker — the abstraction over arctic (and any future OAuth client).
 * Owns: authorization URLs, code exchange, and refresh-with-rotation for
 * connector tokens. Swapping arctic out is a change to this file only.
 */

import { connections, type Database } from "@lifepress/db";
import { Google, OAuth2Client, Reddit, Strava } from "arctic";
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
  /** PKCE providers (Google) require a code verifier on both legs */
  usesPkce: boolean;
  createAuthorizationURL(state: string, codeVerifier: string): URL;
  exchangeCode(code: string, codeVerifier: string): Promise<TokenSet>;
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
      usesPkce: false,
      createAuthorizationURL: (state) =>
        strava.createAuthorizationURL(state, ["activity:read_all"]),
      exchangeCode: async (code) => toTokenSet(await strava.validateAuthorizationCode(code)),
      refresh: async (refreshToken) => toTokenSet(await strava.refreshAccessToken(refreshToken)),
    });
  }

  if (config.GOOGLE_CLIENT_ID && config.GOOGLE_CLIENT_SECRET) {
    const google = new Google(
      config.GOOGLE_CLIENT_ID,
      config.GOOGLE_CLIENT_SECRET,
      `${config.PUBLIC_URL}/auth/connect/youtube/callback`,
    );
    broker.set("youtube", {
      service: "youtube",
      usesPkce: true,
      createAuthorizationURL: (state, codeVerifier) => {
        const url = google.createAuthorizationURL(state, codeVerifier, [
          "https://www.googleapis.com/auth/youtube.readonly",
        ]);
        // offline access is required for a refresh token
        url.searchParams.set("access_type", "offline");
        url.searchParams.set("prompt", "consent");
        return url;
      },
      exchangeCode: async (code, codeVerifier) =>
        toTokenSet(await google.validateAuthorizationCode(code, codeVerifier)),
      refresh: async (refreshToken) => toTokenSet(await google.refreshAccessToken(refreshToken)),
    });
  }

  if (config.REDDIT_CLIENT_ID && config.REDDIT_CLIENT_SECRET) {
    const reddit = new Reddit(
      config.REDDIT_CLIENT_ID,
      config.REDDIT_CLIENT_SECRET,
      `${config.PUBLIC_URL}/auth/connect/reddit/callback`,
    );
    broker.set("reddit", {
      service: "reddit",
      usesPkce: false,
      createAuthorizationURL: (state) => {
        const url = reddit.createAuthorizationURL(state, ["identity", "history", "read"]);
        // without duration=permanent Reddit issues no refresh token
        url.searchParams.set("duration", "permanent");
        return url;
      },
      exchangeCode: async (code) => toTokenSet(await reddit.validateAuthorizationCode(code)),
      refresh: async (refreshToken) => toTokenSet(await reddit.refreshAccessToken(refreshToken)),
    });
  }

  if (config.FOURSQUARE_CLIENT_ID && config.FOURSQUARE_CLIENT_SECRET) {
    // Foursquare/Swarm: plain OAuth2, tokens never expire, no refresh token
    const fsq = new OAuth2Client(
      config.FOURSQUARE_CLIENT_ID,
      config.FOURSQUARE_CLIENT_SECRET,
      `${config.PUBLIC_URL}/auth/connect/swarm/callback`,
    );
    broker.set("swarm", {
      service: "swarm",
      usesPkce: false,
      createAuthorizationURL: (state) =>
        fsq.createAuthorizationURL("https://foursquare.com/oauth2/authenticate", state, []),
      exchangeCode: async (code) =>
        toTokenSet(
          await fsq.validateAuthorizationCode(
            "https://foursquare.com/oauth2/access_token",
            code,
            null,
          ),
        ),
      refresh: async () => {
        throw new Error("Foursquare tokens do not expire; re-connect if revoked");
      },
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
