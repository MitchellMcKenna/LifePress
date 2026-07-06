/**
 * LifePress push relay — the one service that holds Apple credentials.
 * Self-hosted instances POST here; the relay signs and delivers to APNs.
 * (Nextcloud model: instances can't hold the APNs key, the relay can't
 * read content because instances send content-free payloads.)
 *
 * Env:
 *   APNS_KEY_PATH   path to the .p8 APNs Auth Key
 *   APNS_KEY_ID     10-char key id
 *   APNS_TEAM_ID    Apple team id
 *   APNS_BUNDLE_ID  me.lifepress.app
 *   APNS_ENV        sandbox | production (default production)
 *   PORT            default 3100
 */

import { createPrivateKey, sign } from "node:crypto";
import { readFileSync } from "node:fs";
import { connect } from "node:http2";
import { serve } from "@hono/node-server";
import { Hono } from "hono";

const KEY_PATH = process.env.APNS_KEY_PATH ?? "";
const KEY_ID = process.env.APNS_KEY_ID ?? "";
const TEAM_ID = process.env.APNS_TEAM_ID ?? "";
const BUNDLE_ID = process.env.APNS_BUNDLE_ID ?? "me.lifepress.app";
const APNS_HOST =
  process.env.APNS_ENV === "sandbox"
    ? "https://api.sandbox.push.apple.com"
    : "https://api.push.apple.com";
const PORT = Number(process.env.PORT ?? 3100);

if (!KEY_PATH || !KEY_ID || !TEAM_ID) {
  console.error("relay: APNS_KEY_PATH, APNS_KEY_ID, APNS_TEAM_ID are required");
  process.exit(1);
}
const privateKey = createPrivateKey(readFileSync(KEY_PATH));

// --- APNs provider JWT (ES256), cached ~50 min (Apple allows 20–60) --------

let cachedJwt: { token: string; issuedAt: number } | null = null;

function b64url(data: Buffer | string): string {
  return Buffer.from(data).toString("base64url");
}

function apnsJwt(): string {
  const now = Math.floor(Date.now() / 1000);
  if (cachedJwt && now - cachedJwt.issuedAt < 50 * 60) return cachedJwt.token;
  const header = b64url(JSON.stringify({ alg: "ES256", kid: KEY_ID }));
  const payload = b64url(JSON.stringify({ iss: TEAM_ID, iat: now }));
  const signature = sign("sha256", Buffer.from(`${header}.${payload}`), {
    key: privateKey,
    dsaEncoding: "ieee-p1363",
  });
  const token = `${header}.${payload}.${b64url(signature)}`;
  cachedJwt = { token, issuedAt: now };
  return token;
}

// --- APNs delivery over HTTP/2 ---------------------------------------------

interface PushOutcome {
  deviceToken: string;
  status: number;
  reason?: string;
}

function pushOne(deviceToken: string, payload: object): Promise<PushOutcome> {
  return new Promise((resolve) => {
    const client = connect(APNS_HOST);
    client.on("error", () => resolve({ deviceToken, status: 0, reason: "connect-error" }));
    const req = client.request({
      ":method": "POST",
      ":path": `/3/device/${deviceToken}`,
      authorization: `bearer ${apnsJwt()}`,
      "apns-topic": BUNDLE_ID,
      "apns-push-type": "alert",
      "apns-priority": "10",
      "content-type": "application/json",
    });
    let status = 0;
    let body = "";
    req.on("response", (headers) => {
      status = Number(headers[":status"] ?? 0);
    });
    req.on("data", (chunk: Buffer) => {
      body += chunk.toString();
    });
    req.on("end", () => {
      client.close();
      let reason: string | undefined;
      try {
        reason = body ? (JSON.parse(body) as { reason?: string }).reason : undefined;
      } catch {
        /* non-JSON error body */
      }
      resolve({ deviceToken, status, ...(reason ? { reason } : {}) });
    });
    req.on("error", () => {
      client.close();
      resolve({ deviceToken, status: 0, reason: "stream-error" });
    });
    req.end(JSON.stringify(payload));
  });
}

// --- HTTP surface ------------------------------------------------------------

const app = new Hono();

app.get("/healthz", (c) => c.json({ ok: true }));

app.post("/push", async (c) => {
  const body = (await c.req.json().catch(() => null)) as {
    instance?: string;
    deviceTokens?: string[];
    payload?: Record<string, unknown>;
  } | null;
  if (!body?.deviceTokens?.length || !body.payload?.aps) {
    return c.json({ error: "deviceTokens[] and payload.aps required" }, 400);
  }
  // v1 trust model: any instance may deliver content-free pushes to tokens it
  // holds; a wrong token 410s harmlessly. TODO before public launch: instance
  // registration (domain challenge) + per-instance rate limits.
  const tokens = body.deviceTokens.slice(0, 50);
  const results = await Promise.all(tokens.map((t) => pushOne(t, body.payload ?? {})));
  const gone = results.filter((r) => r.status === 410).map((r) => r.deviceToken);
  const delivered = results.filter((r) => r.status === 200).length;
  console.log(
    `[relay] ${body.instance ?? "?"}: ${delivered}/${tokens.length} delivered${gone.length ? `, ${gone.length} gone` : ""}`,
  );
  // Instances should prune tokens returned in `gone`
  return c.json({ delivered, gone, results });
});

serve({ fetch: app.fetch, port: PORT }, (info) => {
  console.log(`[relay] listening on :${info.port} → ${APNS_HOST} (${BUNDLE_ID})`);
});
