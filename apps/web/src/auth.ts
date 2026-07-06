import type { Config } from "@lifepress/core/config";
import { accounts, type Database, sessions, users, verifications } from "@lifepress/db";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { bearer } from "better-auth/plugins";
import { count } from "drizzle-orm";

export function createAuth(db: Database, config: Config) {
  return betterAuth({
    // Bearer tokens for the native app (capacitor://localhost can't use
    // cross-origin cookies); web keeps cookie sessions unchanged.
    plugins: [bearer()],
    trustedOrigins: ["capacitor://localhost", "http://localhost"],
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            // Signup policy: single-user instances close after the first user;
            // multi-user instances follow SIGNUPS (open|invite|closed).
            const [row] = await db.select({ value: count() }).from(users);
            const existing = row?.value ?? 0;
            if (config.SINGLE_USER && existing > 0) {
              throw new Error("Signups are closed on this instance");
            }
            if (!config.SINGLE_USER && config.SIGNUPS === "closed" && existing > 0) {
              throw new Error("Signups are closed on this instance");
            }
            // First user becomes the instance owner
            return { data: { ...user, isOwner: existing === 0 } };
          },
        },
      },
    },
    baseURL: config.PUBLIC_URL,
    secret: config.LIFEPRESS_SECRET,
    database: drizzleAdapter(db, {
      provider: "pg",
      // keys must match the custom modelNames below
      schema: { users, sessions, accounts, verifications },
    }),
    user: {
      modelName: "users",
      additionalFields: {
        username: { type: "string", required: true, unique: true, input: true },
        bio: { type: "string", required: false, input: true },
        isOwner: { type: "boolean", required: false, defaultValue: false, input: false },
      },
      fields: {
        image: "avatarUrl",
      },
    },
    session: { modelName: "sessions" },
    account: { modelName: "accounts" },
    verification: { modelName: "verifications" },
    emailAndPassword: {
      enabled: true,
    },
    advanced: {
      database: {
        generateId: false,
      },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
