// Seed: প্যাকেজ + (শর্তসাপেক্ষে) অ্যাডমিন + (opt-in) demo ডেটা।
// চালানো: DATABASE_URL=... npm run db:seed
//
// নিরাপত্তা নিয়ম (live DB-তে দুর্বল default পাসওয়ার্ড কখনো নয়):
// - ADMIN_PASSWORD env না থাকলে অ্যাডমিন অ্যাকাউন্ট তৈরি হয় না — শুধু log-এ জানানো হয়।
//   পরে ADMIN_PASSWORD বসিয়ে আবার seed/redeploy চালালেই অ্যাডমিন তৈরি হবে।
// - Demo সেলার/দোকান/অর্ডার শুধু DEMO_SELLER_PASSWORD দিলে অথবা SEED_DEMO=1 দিলে তৈরি হয়।
//   SEED_DEMO=1 কিন্তু পাসওয়ার্ড না দিলে: লোকালে demo1234, production/Vercel-এ
//   অজানা random পাসওয়ার্ড (demo লগইন বন্ধ থাকবে)।
// Idempotent per-entity: প্যাকেজ নাম দিয়ে, অ্যাডমিন/demo ইমেইল দিয়ে যাচাই হয় —
// একটা অংশ আগে তৈরি থাকলেও বাকিগুলো পরে তৈরি হতে পারে, duplicate হয় না।
import { randomBytes } from "node:crypto";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { eq } from "drizzle-orm";
import * as schema from "../lib/db/schema";
import { hashPassword } from "../lib/password";
import { orders as mockOrders, products as mockProducts, sellers as mockSellers } from "../lib/mock-data";

const KNOWN_WEAK = new Set(["admin1234", "demo1234", "password", "12345678"]);

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL নেই — seed চালানো যাবে না।");
    process.exit(1);
  }
  const client = postgres(url, { max: 1, prepare: false });
  const db = drizzle(client, { schema });
  const { users, shops, packages, subscriptions, payments, customers, products, orders, orderItems } = schema;

  // --- প্যাকেজ (সবসময়, নাম দিয়ে idempotent) ---
  await db
    .insert(packages)
    .values([
      { name: "Starter", price: 499, orderLimit: 300 },
      { name: "Growth", price: 999, orderLimit: 1000 },
      { name: "Pro", price: 1999, orderLimit: null },
    ])
    .onConflictDoNothing({ target: packages.name });
  const pkgRows = await db.select().from(packages);
  const pkgByName = Object.fromEntries(pkgRows.map((p) => [p.name, p]));
  console.log(`প্যাকেজ ready: ${pkgRows.map((p) => p.name).join(", ")}`);

  // --- অ্যাডমিন (শুধু ADMIN_PASSWORD দিলে) ---
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@sellerops.demo").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    console.log(
      "⚠️ ADMIN_PASSWORD env নেই — অ্যাডমিন অ্যাকাউন্ট তৈরি করা হয়নি (admin skipped). " +
        "ADMIN_PASSWORD বসিয়ে redeploy/আবার seed চালালেই অ্যাডমিন তৈরি হবে।",
    );
  } else if (KNOWN_WEAK.has(adminPassword) || adminPassword.length < 8) {
    console.log(
      "⚠️ ADMIN_PASSWORD খুব দুর্বল (পরিচিত default বা ৮ অক্ষরের কম) — অ্যাডমিন তৈরি করা হয়নি। " +
        "শক্ত পাসওয়ার্ড দিয়ে আবার চালান।",
    );
  } else {
    const [existingAdmin] = await db.select().from(users).where(eq(users.email, adminEmail)).limit(1);
    if (existingAdmin) {
      console.log(`অ্যাডমিন আগেই আছে (${adminEmail}) — বাদ দেওয়া হলো, পাসওয়ার্ড বদলানো হয়নি।`);
    } else {
      const [admin] = await db
        .insert(users)
        .values({
          name: "Bokul (Admin)", email: adminEmail, phone: null,
          passwordHash: hashPassword(adminPassword), role: "admin",
        })
        .returning();
      console.log(`অ্যাডমিন তৈরি হয়েছে: ${adminEmail} (id: ${admin.id})`);
    }
  }

  // --- Demo ডেটা (শুধু opt-in) ---
  const demoOptIn = Boolean(process.env.DEMO_SELLER_PASSWORD) || process.env.SEED_DEMO === "1";
  if (!demoOptIn) {
    console.log(
      "Demo ডেটা বাদ দেওয়া হলো (DEMO_SELLER_PASSWORD বা SEED_DEMO=1 দেওয়া হয়নি) — " +
        "live DB-তে demo অ্যাকাউন্ট তৈরি হয়নি।",
    );
    console.log("Seed শেষ ✅");
    await client.end();
    return;
  }

  const isProd = process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);
  const demoEmail = (process.env.DEMO_SELLER_EMAIL || "demo@sellerops.demo").toLowerCase();
  // পাসওয়ার্ড দেওয়া থাকলে সেটাই; SEED_DEMO=1 শুধু হলে লোকালে demo1234,
  // production-এ অজানা random (কেউ demo অ্যাকাউন্টে লগইন করতে পারবে না)।
  const demoPassword =
    process.env.DEMO_SELLER_PASSWORD || (isProd ? randomBytes(24).toString("hex") : "demo1234");
  if (!process.env.DEMO_SELLER_PASSWORD && isProd) {
    console.log("⚠️ SEED_DEMO=1 কিন্তু DEMO_SELLER_PASSWORD নেই — production-এ demo লগইন বন্ধ (random পাসওয়ার্ড)।");
  }
  const extraSellerPassword = () =>
    process.env.DEMO_SELLER_PASSWORD || (isProd ? randomBytes(24).toString("hex") : "demo1234");

  const [existingDemo] = await db.select().from(users).where(eq(users.email, demoEmail)).limit(1);
  const [existingDemoShop] = existingDemo
    ? await db.select().from(shops).where(eq(shops.ownerId, existingDemo.id)).limit(1)
    : [undefined];

  if (existingDemo && existingDemoShop) {
    console.log(`Demo সেলার আগেই আছে (${demoEmail}) — demo দোকান/অর্ডার আবার তৈরি করা হয়নি।`);
  } else {
    const demoSeller =
      existingDemo ??
      (
        await db
          .insert(users)
          .values({
            name: "রফিকুল ইসলাম", email: demoEmail, phone: "01711112222",
            passwordHash: hashPassword(demoPassword), role: "seller",
          })
          .returning()
      )[0];
    const [demoShop] = await db
      .insert(shops)
      .values({
        ownerId: demoSeller.id, name: "ঢাকা ফ্যাশন হাউস",
        phone: "01711112222", bkashNumber: "01711112222", defaultCourier: "Steadfast",
      })
      .returning();
    await db.insert(subscriptions).values({
      shopId: demoShop.id, packageId: pkgByName["Growth"].id, status: "active",
      endsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    });

    const productRows = await db
      .insert(products)
      .values(mockProducts.map((p) => ({
        shopId: demoShop.id, name: p.name, price: p.price, cost: p.cost, stock: p.stock,
      })))
      .returning();
    const productByName = Object.fromEntries(productRows.map((p) => [p.name, p]));

    // mock অর্ডারগুলো আসল তারিখসহ (আজ/গতকাল/কয়দিন আগে)
    const daysAgo = (label: string) => {
      if (label.startsWith("আজ")) return 0;
      if (label.startsWith("গতকাল")) return 1;
      const m = label.match(/^(\d+) দিন/);
      return m ? Number(m[1]) : 3;
    };
    const customerByPhone = new Map<string, string>();
    for (const o of [...mockOrders].reverse()) {
      let customerId = customerByPhone.get(o.phone);
      if (!customerId) {
        const [c] = await db
          .insert(customers)
          .values({ shopId: demoShop.id, name: o.customer, phone: o.phone, address: o.address, district: o.district })
          .returning();
        customerId = c.id;
        customerByPhone.set(o.phone, customerId);
      }
      const createdAt = new Date(Date.now() - daysAgo(o.date) * 24 * 60 * 60 * 1000);
      const [order] = await db
        .insert(orders)
        .values({
          shopId: demoShop.id, customerId, code: o.id, status: o.status,
          address: o.address, district: o.district, deliveryCharge: o.deliveryCharge,
          advancePaid: o.advancePaid ?? 0, courier: o.courier ?? null,
          tracking: o.tracking ?? null, returnReason: o.returnReason ?? null,
          createdAt, updatedAt: createdAt,
        })
        .returning();
      await db.insert(orderItems).values({
        orderId: order.id,
        productId: productByName[o.product]?.id ?? null,
        name: o.product, price: o.price, cost: o.cost, quantity: 1,
      });
    }
    console.log(`Demo সেলার তৈরি হয়েছে: ${demoEmail}`);
  }

  // বাকি mock সেলাররা (অ্যাডমিন পেজের জন্য) + pending পেমেন্ট — ইমেইল দিয়ে idempotent
  for (const s of mockSellers.slice(1)) {
    const email = `seller-${s.id.toLowerCase()}@sellerops.demo`;
    const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (existing) continue;
    const [u] = await db
      .insert(users)
      .values({
        name: s.owner,
        email,
        phone: s.phone,
        passwordHash: hashPassword(extraSellerPassword()),
        role: "seller",
      })
      .returning();
    const [shop] = await db
      .insert(shops)
      .values({ ownerId: u.id, name: s.shop, phone: s.phone, bkashNumber: s.phone })
      .returning();
    const pkgName = s.plan.split(" ")[0];
    await db.insert(subscriptions).values({
      shopId: shop.id,
      packageId: pkgByName[pkgName]?.id ?? null,
      status: s.active ? "active" : "inactive",
      endsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    });
    if (!s.active) {
      await db.insert(payments).values({
        shopId: shop.id,
        packageId: pkgByName[pkgName]?.id ?? null,
        amount: pkgByName[pkgName]?.price ?? 499,
        method: s.id === "S-104" ? "bKash" : "Nagad",
        trxId: s.id === "S-104" ? "CKH7X2P9LM" : "NGD4819203",
        status: "pending",
      });
    }
  }

  console.log("Seed শেষ ✅");
  await client.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
