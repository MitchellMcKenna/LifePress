import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Dashboard SPA: source in src/dashboard, built to dist-app, served by Hono at /app
export default defineConfig({
  root: "src/dashboard",
  base: "/app/",
  plugins: [react(), tailwindcss()],
  build: {
    outDir: "../../dist-app",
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
