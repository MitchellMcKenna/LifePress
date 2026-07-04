/**
 * OAuth connect flow for connector tokens: /auth/connect/:service(/callback).
 * Session-required; tokens land encrypted on a new connection row.
 */
import { listConnectors } from "@lifepress/connectors";
import { type Config, encryptSecret, type TokenBroker } from "@lifepress/core";
import { connections, type Database } from "@lifepress/db";
import { generateCodeVerifier } from "arctic";
import { Hono } from "hono";
import { getCookie, setCookie } from "hono/cookie";
import type { Auth } from "./auth.ts";

const STATE_COOKIE = "lifepress_oauth_state";

export function createConnectRoutes(db: Database, auth: Auth, config: Config, broker: TokenBroker) {
  const app = new Hono();

  app.get("/auth/connect/:service", async (c) => {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    if (!session) return c.redirect("/app/");
    const service = c.req.param("service");
    const provider = broker.get(service);
    if (!provider) return c.text(`Service "${service}" is not configured on this instance`, 404);

    const state = crypto.randomUUID();
    const codeVerifier = generateCodeVerifier();
    setCookie(c, STATE_COOKIE, `${service}:${state}:${codeVerifier}`, {
      httpOnly: true,
      sameSite: "Lax",
      secure: config.PUBLIC_URL.startsWith("https://"),
      maxAge: 600,
      path: "/auth/connect",
    });
    return c.redirect(provider.createAuthorizationURL(state, codeVerifier).toString());
  });

  app.get("/auth/connect/:service/callback", async (c) => {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    if (!session) return c.redirect("/app/");
    const service = c.req.param("service");
    const provider = broker.get(service);
    if (!provider) return c.text("unknown service", 404);

    const code = c.req.query("code");
    const state = c.req.query("state");
    const cookie = getCookie(c, STATE_COOKIE);
    const [cookieService, cookieState, codeVerifier] = cookie?.split(":") ?? [];
    if (!code || !state || cookieService !== service || cookieState !== state || !codeVerifier) {
      return c.text("OAuth state mismatch — start over from the dashboard", 400);
    }

    try {
      const tokens = await provider.exchangeCode(code, codeVerifier);
      const connector = listConnectors().find((x) => x.service === service);
      await db.insert(connections).values({
        userId: session.user.id,
        service,
        displayName: connector?.displayName ?? service,
        config: {},
        accessTokenEnc: encryptSecret(tokens.accessToken, config.LIFEPRESS_SECRET),
        refreshTokenEnc: tokens.refreshToken
          ? encryptSecret(tokens.refreshToken, config.LIFEPRESS_SECRET)
          : null,
        tokenExpiresAt: tokens.expiresAt,
        status: "active",
        nextPollAt: new Date(),
      });
      return c.redirect("/app/?connected=" + encodeURIComponent(service));
    } catch (err) {
      console.error(`[connect] ${service} code exchange failed:`, err);
      return c.text("Connection failed — the authorization could not be completed", 502);
    }
  });

  return app;
}
