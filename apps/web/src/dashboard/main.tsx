import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import { initNativeState, setupPushTapRouting, setupShareIntake } from "./native.ts";
import "./styles.css";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 10_000 } },
});

// Native shell: hydrate instance/token from durable storage before render,
// and arm notification-tap routing before anything can race it
await initNativeState();
setupPushTapRouting();
setupShareIntake();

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

// PWA: register the service worker (prod builds only — dev server has no /app/sw.js)
if (import.meta.env.PROD && !import.meta.env.VITE_NATIVE && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/app/sw.js", { scope: "/app/" }).catch(() => {
      // non-fatal: the dashboard works fine without it
    });
  });
}
