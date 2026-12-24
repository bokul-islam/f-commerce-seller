// Migration চালানো: DATABASE_URL=... npm run db:migrate
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL নেই — migration চালানো যাবে না।");
    process.exit(1);
  }
  const client = postgres(url, { max: 1, prepare: false });
  await migrate(drizzle(client), { migrationsFolder: "./drizzle" });
  console.log("Migration শেষ ✅");
  await client.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
