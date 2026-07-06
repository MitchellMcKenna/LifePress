import { createAuthClient } from "better-auth/react";
import { hc } from "hono/client";
import type { Api } from "../api/index.ts";
import { getInstanceUrl, getToken, setToken } from "./native.ts";

/**
 * Web/PWA: instanceUrl "" → same-origin requests with cookie sessions
 * (byte-identical to the pre-factory behavior).
 * Native shell: absolute instance URL + Authorization: Bearer header, token
 * captured from better-auth's set-auth-token response header at sign-in.
 */
const instanceUrl = getInstanceUrl();

function authHeaders(): Record<string, string> {
  const token = instanceUrl ? getToken() : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/** Typed RPC client for the dashboard API. */
export const api = hc<Api>(`${instanceUrl}/api/v1`, {
  headers: authHeaders,
});

/** Instance-aware fetch for non-RPC calls (uploads etc.): prefixes the
 * instance URL and attaches the bearer header on native. */
export function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  return fetch(`${instanceUrl}${path}`, {
    ...init,
    headers: { ...authHeaders(), ...(init?.headers ?? {}) },
  });
}

export const authClient = createAuthClient({
  ...(instanceUrl ? { baseURL: instanceUrl } : {}),
  fetchOptions: {
    ...(instanceUrl
      ? {
          auth: { type: "Bearer", token: () => getToken() ?? "" },
        }
      : {}),
    onSuccess: (ctx) => {
      // Bearer flow: persist the session token issued at sign-in
      const token = ctx.response.headers.get("set-auth-token");
      if (token && instanceUrl) setToken(token);
    },
  },
});
