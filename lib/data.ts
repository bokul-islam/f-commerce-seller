import { and, desc, eq, gte, sql } from "drizzle-orm";
import { getDb } from "./db";
import {
  customers, orderItems, orders as ordersTable, packages, payments,
  products as productsTable, shops, subscriptions, users,
} from "./db/schema";
import {
  orders as mockOrders, products as mockProducts, sellers as mockSellers,
  pendingPayments as mockPayments, returnReasons as mockReturnReasons,
  weeklySales as mockWeekly, type Order, type Product,
} from "./mock-data";

// সব query shop-scoped। DATABASE_URL না থাকলে mock ডেটা ফেরত আসে।

const bnDate = (d: Date) =>
  d.toLocaleString("bn-BD", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export async function getOrders(shopId: string | null): Promise<Order[]> {
  const db = getDb();
  if (!db || !shopId) return mockOrders;
  const rows = await db
    .select({ order: ordersTable, customer: customers })
    .from(ordersTable)
    .innerJoin(customers, eq(ordersTable.customerId, customers.id))
    .where(eq(ordersTable.shopId, shopId))
    .orderBy(desc(ordersTable.createdAt))
    .limit(500);
  if (rows.length === 0) return [];
  const items = await db
    .select()
    .from(orderItems)
    .where(sql`${orderItems.orderId} IN (${sql.join(rows.map((r) => sql`${r.order.id}`), sql`, `)})`);
  const byOrder = new Map<string, typeof items>();
  for (const it of items) {
    const arr = byOrder.get(it.orderId) ?? [];
    arr.push(it);
    byOrder.set(it.orderId, arr);
  }
  return rows.map(({ order: o, customer: c }) => {
    const its = byOrder.get(o.id) ?? [];
    return {
      id: o.code,
      customer: c.name,
      phone: c.phone,
      address: o.address,
      district: o.district,
      product: its.map((i) => (i.quantity > 1 ? `${i.name} ×${i.quantity}` : i.name)).join(", ") || "—",
      price: its.reduce((s, i) => s + i.price * i.quantity, 0),
      cost: its.reduce((s, i) => s + i.cost * i.quantity, 0),
      deliveryCharge: o.deliveryCharge,
      advancePaid: o.advancePaid,
      status: o.status,
      courier: o.courier ?? undefined,
      tracking: o.tracking ?? undefined,
      courierStatus: o.courierStatus ?? undefined,
      returnReason: o.returnReason ?? undefined,
      date: bnDate(o.createdAt),
      createdAt: o.createdAt.toISOString(),
    };
  });
}

export async function getProducts(shopId: string | null): Promise<Product[]> {
  const db = getDb();
  if (!db || !shopId) return mockProducts;
  const rows = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.shopId, shopId))
    .orderBy(desc(productsTable.createdAt));
  return rows
    .filter((p) => p.active)
    .map((p) => ({ id: p.id, name: p.name, price: p.price, cost: p.cost, stock: p.stock }));
}

export interface ShopSettings {
  name: string;
  phone: string;
  bkash: string;
  courier: string;
  deliveryInside: number;
  deliveryOutside: number;
  packageName: string;
  packagePrice: number;
  orderLimit: number | null;
  subscriptionStatus: string;
  subscriptionEnds: string | null;
  ordersThisMonth: number;
}

export async function getShopSettings(shopId: string | null): Promise<ShopSettings> {
  const db = getDb();
  const fallback: ShopSettings = {
    name: "ঢাকা ফ্যাশন হাউস", phone: "01711112222", bkash: "01711112222",
    courier: "Steadfast", deliveryInside: 60, deliveryOutside: 120,
    packageName: "Growth", packagePrice: 999, orderLimit: 1000,
    subscriptionStatus: "active", subscriptionEnds: null, ordersThisMonth: 412,
  };
  if (!db || !shopId) return fallback;
  const [shop] = await db.select().from(shops).where(eq(shops.id, shopId)).limit(1);
  if (!shop) return fallback;
  const [sub] = await db
    .select({ sub: subscriptions, pkg: packages })
    .from(subscriptions)
    .leftJoin(packages, eq(subscriptions.packageId, packages.id))
    .where(eq(subscriptions.shopId, shopId))
    .orderBy(desc(subscriptions.createdAt))
    .limit(1);
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(ordersTable)
    .where(and(eq(ordersTable.shopId, shopId), gte(ordersTable.createdAt, monthStart)));
  return {
    name: shop.name,
    phone: shop.phone ?? "",
    bkash: shop.bkashNumber ?? "",
    courier: shop.defaultCourier,
    deliveryInside: shop.deliveryChargeInside,
    deliveryOutside: shop.deliveryChargeOutside,
    packageName: sub?.pkg?.name ?? "Trial",
    packagePrice: sub?.pkg?.price ?? 0,
    orderLimit: sub?.pkg?.orderLimit ?? null,
    subscriptionStatus: sub?.sub.status ?? "trial",
    subscriptionEnds: sub?.sub.endsAt ? bnDate(sub.sub.endsAt) : null,
    ordersThisMonth: count,
  };
}

export interface PackageOption { id: string; name: string; price: number; orderLimit: number | null }

export async function getPackages(): Promise<PackageOption[]> {
  const db = getDb();
  const fallback = [
    { id: "starter", name: "Starter", price: 499, orderLimit: 300 },
    { id: "growth", name: "Growth", price: 999, orderLimit: 1000 },
    { id: "pro", name: "Pro", price: 1999, orderLimit: null },
  ];
  if (!db) return fallback;
  const rows = await db.select().from(packages).orderBy(packages.price);
  return rows.length ? rows.map((p) => ({ id: p.id, name: p.name, price: p.price, orderLimit: p.orderLimit })) : fallback;
}

// সাপ্তাহিক গ্রাফ: আসল অর্ডার থেকে শেষ ৭ দিন; mock মোডে পুরনো mock।
export function weeklyFromOrders(list: Order[]): Array<{ day: string; orders: number; delivered: number }> {
  if (!list.some((o) => o.createdAt)) return mockWeekly;
  const days = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহস্পতি", "শুক্র", "শনি"];
  const out: Array<{ day: string; orders: number; delivered: number }> = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const same = list.filter((o) => {
      if (!o.createdAt) return false;
      const c = new Date(o.createdAt);
      return c.getFullYear() === d.getFullYear() && c.getMonth() === d.getMonth() && c.getDate() === d.getDate();
    });
    out.push({
      day: days[d.getDay()],
      orders: same.length,
      delivered: same.filter((o) => o.status === "delivered").length,
    });
  }
  return out;
}

export function returnReasonsFromOrders(list: Order[]) {
  if (!list.some((o) => o.createdAt)) return mockReturnReasons;
  const counts = new Map<string, number>();
  for (const o of list) {
    if ((o.status === "returned" || o.status === "cancelled") && o.returnReason) {
      counts.set(o.returnReason, (counts.get(o.returnReason) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([reason, count]) => ({ reason, count }))
    .sort((a, b) => b.count - a.count);
}

export interface AdminSeller {
  shopId: string; shop: string; owner: string; email: string; phone: string;
  plan: string; orders: number; active: boolean; joined: string;
}
export interface AdminPayment {
  id: string; shop: string; amount: number; method: string; trx: string; date: string;
}

export async function getAdminData(): Promise<{ sellers: AdminSeller[]; payments: AdminPayment[]; mrr: number }> {
  const db = getDb();
  if (!db) {
    return {
      sellers: mockSellers.map((s) => ({
        shopId: s.id, shop: s.shop, owner: s.owner, email: "", phone: s.phone,
        plan: s.plan, orders: s.orders, active: s.active, joined: s.joined,
      })),
      payments: mockPayments.map((p) => ({ ...p })),
      mrr: 499 + 999 + 1999,
    };
  }
  const shopRows = await db
    .select({ shop: shops, owner: users })
    .from(shops)
    .innerJoin(users, eq(shops.ownerId, users.id))
    .orderBy(desc(shops.createdAt));
  const sellers: AdminSeller[] = [];
  let mrr = 0;
  for (const { shop, owner } of shopRows) {
    const [sub] = await db
      .select({ sub: subscriptions, pkg: packages })
      .from(subscriptions)
      .leftJoin(packages, eq(subscriptions.packageId, packages.id))
      .where(eq(subscriptions.shopId, shop.id))
      .orderBy(desc(subscriptions.createdAt))
      .limit(1);
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(ordersTable)
      .where(eq(ordersTable.shopId, shop.id));
    const active = sub?.sub.status === "active" || sub?.sub.status === "trial";
    if (sub?.sub.status === "active" && sub.pkg) mrr += sub.pkg.price;
    sellers.push({
      shopId: shop.id, shop: shop.name, owner: owner.name, email: owner.email,
      phone: shop.phone ?? owner.phone ?? "",
      plan: sub?.pkg ? `${sub.pkg.name} ৳${sub.pkg.price}` : "Trial",
      orders: count, active,
      joined: shop.createdAt.toLocaleDateString("bn-BD", { month: "long", year: "numeric" }),
    });
  }
  const payRows = await db
    .select({ payment: payments, shop: shops })
    .from(payments)
    .innerJoin(shops, eq(payments.shopId, shops.id))
    .where(eq(payments.status, "pending"))
    .orderBy(desc(payments.createdAt));
  return {
    sellers,
    payments: payRows.map(({ payment: p, shop }) => ({
      id: p.id, shop: shop.name, amount: p.amount, method: p.method,
      trx: p.trxId, date: bnDate(p.createdAt),
    })),
    mrr,
  };
}
