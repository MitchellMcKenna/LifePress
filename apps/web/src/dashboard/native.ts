/**
 * Platform detection + instance/token storage + native helpers.
 *
 * Web/PWA: same-origin, cookie sessions — instanceUrl "" and no token.
 * Native (Capacitor shell): bundled SPA at capacitor://localhost talking to a
 * user-chosen instance over bearer tokens.
 *
 * Storage: localStorage is the synchronous mirror (module-init reads need it);
 * @capacitor/preferences is the durable copy on native (WKWebView localStorage
 * can be evicted). initNativeState() hydrates the mirror before first render.
 */
import { Capacitor } from "@capacitor/core";

export function isNative(): boolean {
  return Capacitor.isNativePlatform();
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

/** Hydrate the sync mirror from durable storage. Call (and await) before
 * the first render on native; no-op on web. */
export async function initNativeState(): Promise<void> {
  if (!isNative()) return;
  const { Preferences } = await import("@capacitor/preferences");
  for (const key of [INSTANCE_KEY, TOKEN_KEY]) {
    const { value } = await Preferences.get({ key });
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  }
}

function persist(key: string, value: string | null): void {
  if (value) localStorage.setItem(key, value);
  else localStorage.removeItem(key);
  if (isNative()) {
    // fire-and-forget: the mirror is already consistent
    import("@capacitor/preferences").then(({ Preferences }) =>
      value ? Preferences.set({ key, value }) : Preferences.remove({ key }),
    );
    // keep the background runner's private KV in sync (it can't read
    // Preferences/localStorage from its own JS context)
    syncNotifyRunnerAuth();
  }
}

/** Background Runner label — must match capacitor.config.ts + Info.plist. */
const RUNNER_LABEL = "me.lifepress.app.check";

/**
 * Mirror instance/token into the Background Runner's CapacitorKV store so
 * readerCheck can call the instance while the app is closed. Failures are
 * non-fatal (web build, runner not installed) but logged — a silent sync
 * failure here is exactly what made background checks no-op unseen.
 */
export function syncNotifyRunnerAuth(): Promise<void> {
  if (!isNative()) return Promise.resolve();
  return import("@capacitor/background-runner")
    .then(({ BackgroundRunner }) =>
      BackgroundRunner.dispatchEvent({
        label: RUNNER_LABEL,
        event: "syncAuth",
        details: { instance: getInstanceUrl(), token: getToken() ?? "" },
      }),
    )
    .then(() => {})
    .catch((err) => console.warn("[notify] runner auth sync failed", err));
}

/** Foreground dispatchEvent promises can hang (plugin caveat) — cap the wait.
 * The native side still executes the event even if the JS promise never
 * settles, so a timeout here is "unconfirmed", not "failed". */
function withTimeout<T>(p: Promise<T>, ms: number): Promise<T | "timeout"> {
  return Promise.race([p, new Promise<"timeout">((r) => setTimeout(() => r("timeout"), ms))]);
}

/**
 * Ask for notification permission (user-initiated — same iOS rule as push).
 * Local notifications only; works on free dev accounts, no APNs involved.
 */
export async function ensureNotifyPermission(): Promise<boolean> {
  if (!isNative()) return false;
  try {
    const { BackgroundRunner } = await import("@capacitor/background-runner");
    const res = await BackgroundRunner.requestPermissions({ apis: ["notifications"] });
    return res.notifications === "granted";
  } catch {
    return false;
  }
}

/** Shape of the diagnostics the runner's readerCheck resolves with. */
interface ReaderCheckStatus {
  ok: boolean;
  kvAuthed: boolean;
  authSource: "args" | "kv" | null;
  count: number;
  lastRunAt: string | null;
  error: string | null;
}

/**
 * Diagnostics for the background reader-check: re-sync auth (awaited), fire
 * a test notification (proves permission + plumbing), then run a real
 * readerCheck with auth passed inline (proves endpoint + cursor even if the
 * KV sync is broken — which the returned kvAuthed flag would expose).
 */
export async function testReaderNotify(): Promise<string> {
  if (!isNative()) return "native app only";
  try {
    const { BackgroundRunner } = await import("@capacitor/background-runner");
    const perm = await BackgroundRunner.requestPermissions({ apis: ["notifications"] });
    if (perm.notifications !== "granted") {
      return "notifications not allowed — enable in Settings › LifePress › Notifications";
    }
    await withTimeout(syncNotifyRunnerAuth(), 3000);
    await withTimeout(
      BackgroundRunner.dispatchEvent({ label: RUNNER_LABEL, event: "testNotify", details: {} }),
      5000,
    );
    const status = await withTimeout(
      BackgroundRunner.dispatchEvent<ReaderCheckStatus>({
        label: RUNNER_LABEL,
        event: "readerCheck",
        details: { instance: getInstanceUrl(), token: getToken() ?? "" },
      }),
      10_000,
    );
    if (status === "timeout") {
      return "test sent (check dispatched, result unconfirmed) — banner in ~5s";
    }
    const bits = [
      status.ok ? "check OK" : `check FAILED: ${status.error ?? "unknown"}`,
      `${status.count} new`,
      `bg auth ${status.kvAuthed ? "synced" : "MISSING"}`,
      status.lastRunAt ? `last run ${status.lastRunAt.slice(0, 16)}Z` : "first recorded run",
    ];
    return `test sent — banner in ~5s · ${bits.join(" · ")}`;
  } catch (err) {
    return `failed: ${err instanceof Error ? err.message : String(err)}`;
  }
}

/** "" = same-origin (web/PWA). Only native sets a real URL. */
export function getInstanceUrl(): string {
  if (!isNative()) return "";
  return localStorage.getItem(INSTANCE_KEY) ?? "";
}

export function setInstanceUrl(url: string): void {
  persist(INSTANCE_KEY, url.replace(/\/$/, ""));
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null): void {
  persist(TOKEN_KEY, token);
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

/** Native camera/library picker → File for the existing upload path.
 * Returns null if unavailable or cancelled. */
export async function pickPhoto(): Promise<File | null> {
  if (!isNative()) return null;
  try {
    const { Camera, CameraResultType, CameraSource } = await import("@capacitor/camera");
    const photo = await Camera.getPhoto({
      resultType: CameraResultType.Uri,
      source: CameraSource.Prompt, // camera or library, user's choice
      quality: 90,
    });
    if (!photo.webPath) return null;
    const blob = await (await fetch(photo.webPath)).blob();
    return new File([blob], `photo.${photo.format ?? "jpg"}`, {
      type: blob.type || "image/jpeg",
    });
  } catch {
    return null; // cancelled or permission denied — composer just stays empty
  }
}

/** Native share sheet; falls back to Web Share API, then false. */
export async function shareUrl(url: string, text?: string): Promise<boolean> {
  if (isNative()) {
    const { Share } = await import("@capacitor/share");
    await Share.share({ url, ...(text ? { text } : {}) });
    return true;
  }
  if (navigator.share) {
    await navigator.share({ url, ...(text ? { text } : {}) });
    return true;
  }
  return false;
}

/**
 * Request push permission (MUST be user-initiated: iOS silently drops
 * everything otherwise — BOTM lesson) and register the APNs token with the
 * instance. Returns true when registration was kicked off.
 */
export async function enablePush(
  registerToken: (deviceToken: string) => Promise<void>,
): Promise<boolean> {
  if (!isNative()) return false;
  const { PushNotifications } = await import("@capacitor/push-notifications");
  const perm = await PushNotifications.requestPermissions();
  if (perm.receive !== "granted") return false;
  // Resolve on the real outcome: free dev accounts can't sign the
  // aps-environment entitlement, so registration fails (registrationError)
  // and callers can fall back instead of reporting push as enabled.
  const outcome = new Promise<boolean>((resolve) => {
    PushNotifications.addListener("registration", (token) => {
      registerToken(token.value).catch(() => {});
      resolve(true);
    });
    PushNotifications.addListener("registrationError", (err) => {
      console.warn("[push] APNs registration failed (no paid account / entitlement?)", err);
      resolve(false);
    });
    setTimeout(() => resolve(false), 10_000);
  });
  await PushNotifications.register();
  return outcome;
}

/**
 * Root-level notification tap routing. Register BEFORE first render and
 * defer navigation past the app's own startup (BOTM: the tap event fires
 * before deep effects mount, and racing the initial redirect eats it).
 */
export async function setupPushTapRouting(): Promise<void> {
  if (!isNative()) return;
  const { PushNotifications } = await import("@capacitor/push-notifications");
  await PushNotifications.addListener("pushNotificationActionPerformed", (action) => {
    const route = (action.notification.data as { route?: string })?.route;
    if (typeof route === "string" && route.startsWith("#/")) {
      setTimeout(() => {
        window.location.hash = route;
      }, 100);
    }
  });
}

/**
 * Share Extension fast path: the extension stashes {text,url} JSON in the
 * App Group suite and opens lifepress://share. Consume it into
 * sessionStorage and announce via a window event; the composer prefills.
 */
export async function setupShareIntake(): Promise<void> {
  if (!isNative()) return;
  const { App } = await import("@capacitor/app");
  const consume = async () => {
    const { Preferences } = await import("@capacitor/preferences");
    const { value } = await Preferences.get({ key: "pendingShare" });
    if (!value) return;
    await Preferences.remove({ key: "pendingShare" });
    sessionStorage.setItem("lifepress.pendingShare", value);
    window.location.hash = "#/home";
    window.dispatchEvent(new Event("lifepress:share"));
  };
  App.addListener("appUrlOpen", ({ url }) => {
    if (url.startsWith("lifepress://share")) consume();
  });
  App.addListener("appStateChange", ({ isActive }) => {
    if (isActive) consume(); // cold-launch / already-open cases
  });
  await consume(); // app launched by the extension
}

/**
 * Notification-tap routing for runner-scheduled notifications. The native
 * delegate stashes {route, itemId?} in the App Group on tap; consume it on
 * launch + every foreground, navigate to the route, and let the Reader
 * focus the item via sessionStorage + event (share-intake pattern).
 */
export async function setupNotifTapIntake(): Promise<void> {
  if (!isNative()) return;
  const { App } = await import("@capacitor/app");
  const consume = async () => {
    const { Preferences } = await import("@capacitor/preferences");
    const { value } = await Preferences.get({ key: "pendingNotifTap" });
    if (!value) return;
    await Preferences.remove({ key: "pendingNotifTap" });
    try {
      const tap = JSON.parse(value) as { route?: string; itemId?: number };
      if (typeof tap.route !== "string" || !tap.route.startsWith("#/")) return;
      // An itemId means the tap names one article → its dedicated page,
      // which works regardless of the feed's pagination/filters.
      window.location.hash = tap.itemId != null ? `#/item/${tap.itemId}` : tap.route;
    } catch {
      // malformed stash — drop it
    }
  };
  App.addListener("appStateChange", ({ isActive }) => {
    if (isActive) consume(); // tap while app was backgrounded/running
  });
  await consume(); // app cold-launched by the tap
}

export function consumePendingShare(): { text?: string; url?: string } | null {
  const raw = sessionStorage.getItem("lifepress.pendingShare");
  if (!raw) return null;
  sessionStorage.removeItem("lifepress.pendingShare");
  try {
    return JSON.parse(raw) as { text?: string; url?: string };
  } catch {
    return null;
  }
}
