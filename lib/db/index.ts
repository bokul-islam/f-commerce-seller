import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export type Db = PostgresJsDatabase<typeof schema>;

// DATABASE_URL না থাকলে null — তখন app mock ডেটায় চলে (live site ভাঙবে না)।
let cached: Db | null | undefined;

export function getDb(): Db | null {
  if (cached !== undefined) return cached;
  const url = process.env.DATABASE_URL;
  if (!url) {
    cached = null;
    return null;
  }
  const client = postgres(url, { max: 5, prepare: false });
  cached = drizzle(client, { schema });
  return cached;
}

export const hasDb = () => Boolean(process.env.DATABASE_URL);
export { schema };
