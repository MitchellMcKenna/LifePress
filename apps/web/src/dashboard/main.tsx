import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import {
  initNativeState,
  setupNotifTapIntake,
  setupPushTapRouting,
  setupShareIntake,
  syncNotifyRunnerAuth,
} from "./native.ts";
import "./styles.css";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 10_000 } },
});

/** Last-resort: paint a boot failure to the screen instead of a blank webview. */
function showBootError(err: unknown): void {
  const root = document.getElementById("root");
  if (!root) return;
  const msg = err instanceof Error ? (err.stack ?? err.message) : String(err);
  root.innerHTML = `<pre style="margin:0;padding:16px;font:12px/1.5 ui-monospace,monospace;color:#b00020;white-space:pre-wrap;word-break:break-word">LifePress failed to start:\n\n${msg}</pre>`;
}
window.addEventListener("error", (e) => showBootError(e.error ?? e.message));
window.addEventListener("unhandledrejection", (e) => showBootError(e.reason));

// Native shell: hydrate instance/token from durable storage before render, and
// arm notification-tap routing before anything can race it. initNativeState is
// best-effort — a Preferences hiccup must not blank the whole app (it just
// means we fall back to the localStorage mirror), so it's caught, not awaited
// at module top level.
async function boot(): Promise<void> {
  try {
    await initNativeState();
  } catch (err) {
    console.error("[boot] initNativeState failed; using localStorage mirror", err);
  }
  setupPushTapRouting();
  setupShareIntake();
  setupNotifTapIntake();
  syncNotifyRunnerAuth(); // background reader-check needs instance/token in its own KV

  // Import the app graph AFTER native state is hydrated so api.ts binds its
  // clients to the real instance URL — and so any import-time throw lands in
  // this try/catch → showBootError instead of a silent blank webview.
  const { App } = await import("./App.tsx");
  const root = document.getElementById("root");
  if (root) {
    createRoot(root).render(
      <StrictMode>
        <QueryClientProvider client={queryClient}>
          <App />
        </QueryClientProvider>
      </StrictMode>,
    );
  }
}

boot().catch(showBootError);

// PWA: register the service worker (prod builds only — dev server has no /app/sw.js)
if (import.meta.env.PROD && !import.meta.env.VITE_NATIVE && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/app/sw.js", { scope: "/app/" }).catch(() => {
      // non-fatal: the dashboard works fine without it
    });
  });
}
