/**
 * Platform detection + instance/token storage for the app shell.
 *
 * Web/PWA: same-origin, cookie sessions — instanceUrl "" and no token.
 * Native (Capacitor, A2+): bundled SPA at capacitor://localhost talking to a
 * user-chosen instance over bearer tokens.
 *
 * A1 note: @capacitor/* isn't a dependency yet, so detection soft-checks the
 * global the shell injects; storage uses localStorage (A2 swaps to
 * Preferences/Keychain behind these same functions).
 */

interface CapacitorGlobal {
  isNativePlatform?: () => boolean;
}

export function isNative(): boolean {
  const cap = (globalThis as { Capacitor?: CapacitorGlobal }).Capacitor;
  return cap?.isNativePlatform?.() ?? false;
}

/** Native shell OR installed PWA. display-mode:standalone does NOT match
 * inside WKWebView (BOTM lesson), hence the isNative OR. */
export function isStandalone(): boolean {
  if (isNative()) return true;
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return window.matchMedia?.("(display-mode: standalone)")?.matches || nav.standalone === true;
}

const INSTANCE_KEY = "lifepress.instance";
const TOKEN_KEY = "lifepress.token";

/** "" = same-origin (web/PWA). Only native sets a real URL. */
export function getInstanceUrl(): string {
  if (!isNative()) return "";
  return localStorage.getItem(INSTANCE_KEY) ?? "";
}

export function setInstanceUrl(url: string): void {
  localStorage.setItem(INSTANCE_KEY, url.replace(/\/$/, ""));
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null): void {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

/** Normalize user input ("lifepress.me", "https://x.dev/") → https base URL. */
export function normalizeInstanceInput(input: string): string | null {
  let raw = input.trim();
  if (!raw) return null;
  if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`;
  try {
    const url = new URL(raw);
    return `${url.protocol}//${url.host}`;
  } catch {
    return null;
  }
}
