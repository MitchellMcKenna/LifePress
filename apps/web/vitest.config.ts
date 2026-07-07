import { defineConfig } from "vitest/config";

// Isolated from vite.config.ts (which roots at src/dashboard for the SPA build)
// so unit tests under test/ are discovered from the package root.
export default defineConfig({
  root: ".",
  test: {
    include: ["test/**/*.test.ts"],
  },
});
