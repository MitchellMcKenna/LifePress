import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

// Dashboard SPA: source in src/dashboard, built to dist-app, served by Hono at /app
// NATIVE=1 → Capacitor bundle variant: relative base, dist-native, no SW
const native = !!process.env.NATIVE;

/**
 * Strip the `crossorigin` attribute Vite adds to the entry <script>/<link>.
 * In the Capacitor WKWebView the bundle loads from the capacitor://localhost
 * custom scheme, and a crossorigin module script fails the CORS check → the
 * script is silently blocked and the app renders blank. Native build only;
 * the web build is same-origin and keeps Vite's default.
 */
function stripCrossorigin(): Plugin {
  return {
    name: "lifepress:strip-crossorigin",
    transformIndexHtml: (html) => html.replace(/\s+crossorigin(?==|>|\s|")/g, ""),
  };
}

export default defineConfig({
  root: "src/dashboard",
  base: native ? "./" : "/app/",
  plugins: [react(), tailwindcss(), ...(native ? [stripCrossorigin()] : [])],
  define: {
    "import.meta.env.VITE_NATIVE": JSON.stringify(native ? "1" : ""),
  },
  build: {
    outDir: native ? "../../dist-native" : "../../dist-app",
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:3000",
      "/auth": "http://localhost:3000",
    },
  },
});
