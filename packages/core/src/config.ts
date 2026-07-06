import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  LIFEPRESS_SECRET: z.string().min(32, "LIFEPRESS_SECRET must be at least 32 characters"),
  PUBLIC_URL: z.url().transform((u) => u.replace(/\/$/, "")),
  PORT: z.coerce.number().int().positive().default(3000),
  SINGLE_USER: z
    .enum(["true", "false"])
    .default("true")
    .transform((v) => v === "true"),
  SIGNUPS: z.enum(["open", "invite", "closed"]).default("closed"),
  MEDIA_DRIVER: z.enum(["local", "s3"]).default("local"),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
  /** Push relay endpoint (holds the APNs key); unset = no native push */
  PUSH_RELAY_URL: z.url().optional(),
  // Optional per-service OAuth app credentials (connector connect flows)
  FOURSQUARE_CLIENT_ID: z.string().optional(),
  FOURSQUARE_CLIENT_SECRET: z.string().optional(),
  STRAVA_CLIENT_ID: z.string().optional(),
  STRAVA_CLIENT_SECRET: z.string().optional(),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  REDDIT_CLIENT_ID: z.string().optional(),
  REDDIT_CLIENT_SECRET: z.string().optional(),
});

export type Config = z.infer<typeof envSchema> & { publicHost: string };

let cached: Config | undefined;

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  if (cached) return cached;
  const parsed = envSchema.safeParse(env);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `  ${i.path.join(".")}: ${i.message}`).join("\n");
    throw new Error(`Invalid environment configuration:\n${issues}`);
  }
  cached = { ...parsed.data, publicHost: new URL(parsed.data.PUBLIC_URL).host };
  return cached;
}

/** Test helper */
export function resetConfigCache(): void {
  cached = undefined;
}
