// Vercel build-এর সময় DB setup (TalentBridge pattern):
// DATABASE_URL থাকলে migration + seed চালায়, তারপর `next build` হয়।
// DATABASE_URL না থাকলে (লোকাল/demo build) পরিষ্কারভাবে skip করে — build ভাঙে না।
//
// DB থাকলেও পৌঁছানো না গেলে build ইচ্ছা করেই FAIL করে (loudly): চুপচাপ
// mock/demo মোডে live হয়ে যাওয়ার চেয়ে deploy আটকে যাওয়া ভালো —
// আগের live version-টাই তখন চলতে থাকে, ভুলটা build log-এ দেখা যায়।
// ADMIN_PASSWORD না থাকলে seed তবু সফল হয় (শুধু প্যাকেজ; অ্যাডমিন পরে)।
//
// Neon scale-to-zero race: প্রথম connection-এ FATAL "server shutting down"
// (08P01) আসতে পারে — তাই migrate/seed দুটোই transient error-এ backoff
// দিয়ে মোট ৫ বার retry হয় (migrate.ts-এর ভেতরেও নিজস্ব retry আছে)।
// Retry শেষেও fail হলে build loudly fail — আগের আচরণই থাকে।
//
// tsx devDependency-তেই আছে — Vercel build-এ devDependencies ইনস্টল হয়
// (tailwind/typescript-ও devDependency এবং live build-এ কাজ করছে),
// তাই dependencies-এ সরানোর দরকার নেই। drizzle-kit build-এ লাগে না:
// migration চলে drizzle-orm-এর migrator দিয়ে (আসল dependency)।
import { spawnSync } from "node:child_process";

if (!process.env.DATABASE_URL) {
  console.log("[db-setup] DATABASE_URL নেই — migration/seed বাদ (demo মোডে build হচ্ছে)।");
  process.exit(0);
}

const TRANSIENT =
  /08P01|0800[0-9]|57P0[123]|ECONNRESET|ECONNREFUSED|ETIMEDOUT|EPIPE|EAI_AGAIN|server shutting down|connection terminated|connection closed|connection reset|socket hang up|timed? ?out|database system is starting up|terminating connection/i;
const BACKOFF_MS = [3000, 6000, 10000, 15000];
const sleepSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

function runWithRetry(label, args) {
  for (let attempt = 1; attempt <= 5; attempt++) {
    console.log(`[db-setup] ${label} চালানো হচ্ছে… (attempt ${attempt}/5)`);
    const res = spawnSync("npx", args, { encoding: "utf8" });
    if (res.stdout) process.stdout.write(res.stdout);
    if (res.stderr) process.stderr.write(res.stderr);
    if (res.status === 0) return;
    const output = `${res.stdout ?? ""}\n${res.stderr ?? ""}`;
    if (!TRANSIENT.test(output) || attempt === 5) {
      console.error(`[db-setup] ${label} fail করেছে (exit ${res.status}) — build থামানো হচ্ছে।`);
      process.exit(res.status ?? 1);
    }
    const wait = BACKOFF_MS[attempt - 1];
    console.warn(`[db-setup] Transient DB error — ${wait / 1000}s পরে ${label} আবার চেষ্টা…`);
    sleepSync(wait);
  }
}

runWithRetry("Migration", ["tsx", "scripts/migrate.ts"]);
runWithRetry("Seed (per-entity idempotent)", ["tsx", "scripts/seed.ts"]);
console.log("[db-setup] DB setup শেষ ✅");
