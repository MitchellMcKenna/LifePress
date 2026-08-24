import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema.ts";

export type Database = ReturnType<typeof createDb>["db"];

export function createDb(databaseUrl: string, opts?: { max?: number }) {
  const pool = new pg.Pool({ connectionString: databaseUrl, max: opts?.max });
  const db = drizzle(pool, { schema, casing: "snake_case" });
  return { db, pool };
}

export * as schema from "./schema.ts";
export * from "./schema.ts";
