// Migration চালানো: DATABASE_URL env থেকে।
// Neon free tier scale-to-zero: compute ঘুম থেকে উঠতে/বন্ধ হতে গিয়ে প্রথম
// query-তে FATAL "server shutting down" (08P01) আসতে পারে — তাই transient
// connection error-এ backoff দিয়ে retry (মোট ৫ বার), তারপর fail loudly।
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

const TRANSIENT_CODES = new Set([
  "08P01", // protocol violation — Neon shutdown race-এ দেখা গেছে
  "08000", "08001", "08003", "08004", "08006", "08007", // connection exception শ্রেণি
  "57P01", "57P02", "57P03", // admin shutdown / cannot connect now
  "ECONNRESET", "ECONNREFUSED", "ETIMEDOUT", "EPIPE", "ENOTFOUND", "EAI_AGAIN",
]);
const TRANSIENT_TEXT = [
  "server shutting down",
  "connection terminated",
  "connection closed",
  "connection reset",
  "socket hang up",
  "timeout",
  "timed out",
  "the database system is starting up",
  "terminating connection",
];

function isTransientDbError(e: unknown): boolean {
  const err = e as { code?: string; message?: string; cause?: unknown };
  if (err?.code && TRANSIENT_CODES.has(err.code)) return true;
  const msg = `${err?.message ?? ""} ${err?.cause instanceof Error ? err.cause.message : ""}`.toLowerCase();
  return TRANSIENT_TEXT.some((t) => msg.includes(t));
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const BACKOFF_MS = [3000, 6000, 10000, 15000]; // ৫ম attempt-এর আগে মোট ~৩৪s অপেক্ষা

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL নেই — migration চালানো যাবে না।");
    process.exit(1);
  }
  let lastError: unknown;
  for (let attempt = 1; attempt <= 5; attempt++) {
    const client = postgres(url, { max: 1, prepare: false, connect_timeout: 30 });
    try {
      // Wake-up ping: Neon compute জাগিয়ে তোলা, আসল migration-এর আগে।
      await client`select 1`;
      await migrate(drizzle(client), { migrationsFolder: "./drizzle" });
      console.log(`Migration শেষ ✅ (attempt ${attempt})`);
      await client.end();
      return;
    } catch (e) {
      lastError = e;
      await client.end({ timeout: 5 }).catch(() => {});
      if (!isTransientDbError(e) || attempt === 5) throw e;
      const wait = BACKOFF_MS[attempt - 1];
      console.warn(
        `[migrate] Transient DB error (attempt ${attempt}/5): ${(e as Error)?.message ?? e} — ${wait / 1000}s পরে আবার চেষ্টা…`,
      );
      await sleep(wait);
    }
  }
  throw lastError;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
