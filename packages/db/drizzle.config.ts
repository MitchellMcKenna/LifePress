import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/schema.ts",
  out: "./migrations",
  dbCredentials: {
    // biome-ignore lint/style/noNonNullAssertion: drizzle-kit is only run with a configured env
    url: process.env.DATABASE_URL!,
  },
});
