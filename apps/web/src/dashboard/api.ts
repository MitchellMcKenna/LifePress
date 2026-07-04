import { createAuthClient } from "better-auth/react";
import { hc } from "hono/client";
import type { Api } from "../api/index.ts";

/** Typed RPC client for the dashboard API (same-origin). */
export const api = hc<Api>("/api/v1");

export const authClient = createAuthClient();
