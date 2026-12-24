// Vercel build-এর সময় DB setup (TalentBridge pattern):
// DATABASE_URL থাকলে migration + seed চালায়, তারপর `next build` হয়।
// DATABASE_URL না থাকলে (লোকাল/demo build) পরিষ্কারভাবে skip করে — build ভাঙে না।
//
// DB থাকলেও পৌঁছানো না গেলে build ইচ্ছা করেই FAIL করে (loudly): চুপচাপ
// mock/demo মোডে live হয়ে যাওয়ার চেয়ে deploy আটকে যাওয়া ভালো —
// আগের live version-টাই তখন চলতে থাকে, ভুলটা build log-এ দেখা যায়।
// ADMIN_PASSWORD না থাকলে seed তবু সফল হয় (শুধু প্যাকেজ; অ্যাডমিন পরে)।
//
// tsx devDependency-তেই আছে — Vercel build-এ devDependencies ইনস্টল হয়
// (tailwind/typescript-ও devDependency এবং live build-এ কাজ করছে),
// তাই dependencies-এ সরানোর দরকার নেই। drizzle-kit build-এ লাগে না:
// migration চলে drizzle-orm-এর migrator দিয়ে (আসল dependency)।
import { execSync } from "node:child_process";

if (!process.env.DATABASE_URL) {
  console.log("[db-setup] DATABASE_URL নেই — migration/seed বাদ (demo মোডে build হচ্ছে)।");
  process.exit(0);
}

console.log("[db-setup] Migration চালানো হচ্ছে…");
execSync("npx tsx scripts/migrate.ts", { stdio: "inherit" });
console.log("[db-setup] Seed চালানো হচ্ছে (per-entity idempotent)…");
execSync("npx tsx scripts/seed.ts", { stdio: "inherit" });
console.log("[db-setup] DB setup শেষ ✅");
