import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Dashboard SPA: source in src/dashboard, built to dist-app, served by Hono at /app
// NATIVE=1 → Capacitor bundle variant: relative base, dist-native, no SW
const native = !!process.env.NATIVE;

export default defineConfig({
  root: "src/dashboard",
  base: native ? "./" : "/app/",
  plugins: [react(), tailwindcss()],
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
