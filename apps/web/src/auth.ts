import type { Config } from "@lifepress/core/config";
import { accounts, type Database, sessions, users, verifications } from "@lifepress/db";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

export function createAuth(db: Database, config: Config) {
  return betterAuth({
    baseURL: config.PUBLIC_URL,
    secret: config.LIFEPRESS_SECRET,
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: {
        user: users,
        session: sessions,
        account: accounts,
        verification: verifications,
      },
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
