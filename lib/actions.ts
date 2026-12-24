"use server";

import { revalidatePath } from "next/cache";
import { and, eq, sql } from "drizzle-orm";
import { getDb } from "./db";
import {
  customers, orderItems, orders, packages, payments, products, shops,
  subscriptions, users,
} from "./db/schema";
import { createSession, destroySession, getCurrentUser } from "./auth";
import { hashPassword, verifyPassword } from "./password";
import { canTransition, cleanAmount, cleanText, emailOk, phoneOk } from "./validate";
import {
  historyFromOrders, riskFromHistory, type OrderStatus,
} from "./mock-data";
import { getOrders } from "./data";

export interface ActionResult { ok: boolean; error?: string; id?: string }

const fail = (error: string): ActionResult => ({ ok: false, error });

// ---------- Auth ----------
export async function signupAction(input: {
  shop: string; name: string; phone: string; email: string; password: string;
}): Promise<ActionResult> {
  const shop = cleanText(input.shop, 120);
  const name = cleanText(input.name, 120);
  const phone = cleanText(input.phone, 20);
  const email = cleanText(input.email, 200).toLowerCase();
  if (!shop) return fail("দোকান/পেজের নাম দিন");
  if (!name) return fail("আপনার নাম দিন");
  if (!phoneOk(phone)) return fail("সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (01 দিয়ে শুরু)");
  if (!emailOk(email)) return fail("সঠিক ইমেইল দিন");
  if (input.password.length < 6) return fail("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে");
  const db = getDb();
  if (!db) return { ok: true }; // mock মোড
  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing.length) return fail("এই ইমেইলে আগেই অ্যাকাউন্ট আছে — লগইন করুন");
  const [user] = await db
    .insert(users)
    .values({ name, email, phone, passwordHash: hashPassword(input.password), role: "seller" })
    .returning();
  const [newShop] = await db
    .insert(shops)
    .values({ ownerId: user.id, name: shop, phone, bkashNumber: phone })
    .returning();
  const trialEnds = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  await db.insert(subscriptions).values({
    shopId: newShop.id, status: "trial", endsAt: trialEnds,
  });
  await createSession(user.id);
  return { ok: true };
}

export async function loginAction(input: { email: string; password: string }): Promise<ActionResult> {
  const email = cleanText(input.email, 200).toLowerCase();
  if (!emailOk(email)) return fail("সঠিক ইমেইল দিন");
  if (input.password.length < 6) return fail("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে");
  const db = getDb();
  if (!db) return { ok: true }; // mock মোড
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user || !verifyPassword(input.password, user.passwordHash)) {
    return fail("ইমেইল বা পাসওয়ার্ড মিলছে না");
  }
  await createSession(user.id);
  return { ok: true };
}

export async function logoutAction() {
  await destroySession();
}

// ---------- Fraud/history check (শুধু নিজের দোকান) ----------
export async function checkPhoneAction(phone: string) {
  const p = cleanText(phone, 20);
  if (!phoneOk(p)) return { ok: false as const, error: "সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (01 দিয়ে শুরু)" };
  const user = await getCurrentUser();
  const list = await getOrders(user?.shopId ?? null);
  const history = historyFromOrders(list, p);
  return { ok: true as const, history, risk: riskFromHistory(history) };
}

// ---------- Orders ----------
export async function createOrderAction(input: {
  customer: string; phone: string; address: string; district: string;
  productId: string; price: number; deliveryCharge: number; advance: number;
}): Promise<ActionResult> {
  const customer = cleanText(input.customer, 120);
  const phone = cleanText(input.phone, 20);
  const address = cleanText(input.address, 300);
  const district = cleanText(input.district, 60);
  const price = cleanAmount(input.price);
  const deliveryCharge = cleanAmount(input.deliveryCharge);
  const advance = cleanAmount(input.advance);
  if (!customer) return fail("কাস্টমারের নাম দিন");
  if (!phoneOk(phone)) return fail("সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (01 দিয়ে শুরু)");
  if (!address) return fail("ঠিকানা দিন");
  if (!district) return fail("জেলা বাছুন");
  if (price === null || price <= 0) return fail("পণ্যের দাম দিন");
  if (deliveryCharge === null || advance === null) return fail("চার্জ/অগ্রিমের পরিমাণ ঠিক করুন");
  if (advance > price + deliveryCharge) return fail("অগ্রিম মোট COD-এর বেশি হতে পারে না");

  const db = getDb();
  const user = await getCurrentUser();
  if (!db || !user?.shopId) return { ok: true, id: "mock" };
  const shopId = user.shopId;

  // পণ্য নিজের দোকানের কিনা যাচাই
  let product: typeof products.$inferSelect | undefined;
  if (input.productId) {
    const rows = await db
      .select()
      .from(products)
      .where(and(eq(products.id, input.productId), eq(products.shopId, shopId)))
      .limit(1);
    product = rows[0];
    if (!product) return fail("পণ্য পাওয়া যায়নি");
  }

  const [cust] = await db
    .insert(customers)
    .values({ shopId, name: customer, phone, address, district })
    .onConflictDoUpdate({
      target: [customers.shopId, customers.phone],
      set: { name: customer, address, district },
    })
    .returning();

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(orders)
    .where(eq(orders.shopId, shopId));
  let code = `ORD-${1043 + count}`;
  for (let i = 0; i < 50; i++) {
    const clash = await db
      .select({ id: orders.id })
      .from(orders)
      .where(and(eq(orders.shopId, shopId), eq(orders.code, code)))
      .limit(1);
    if (!clash.length) break;
    code = `ORD-${1043 + count + i + 1}`;
  }

  const [order] = await db
    .insert(orders)
    .values({
      shopId, customerId: cust.id, code, status: "new",
      address, district, deliveryCharge, advancePaid: advance,
    })
    .returning();
  await db.insert(orderItems).values({
    orderId: order.id,
    productId: product?.id ?? null,
    name: product?.name ?? "পণ্য",
    price,
    cost: product?.cost ?? 0,
    quantity: 1,
  });
  if (product && product.stock > 0) {
    await db
      .update(products)
      .set({ stock: sql`GREATEST(${products.stock} - 1, 0)` })
      .where(eq(products.id, product.id));
  }
  revalidatePath("/orders");
  revalidatePath("/dashboard");
  return { ok: true, id: code };
}

export async function updateOrderStatusAction(input: {
  code: string; to: OrderStatus; returnReason?: string; courier?: string; tracking?: string;
}): Promise<ActionResult> {
  const db = getDb();
  const user = await getCurrentUser();
  if (!db || !user?.shopId) return { ok: true };
  const [order] = await db
    .select()
    .from(orders)
    .where(and(eq(orders.shopId, user.shopId), eq(orders.code, input.code)))
    .limit(1);
  if (!order) return fail("অর্ডার পাওয়া যায়নি");
  if (!canTransition(order.status, input.to)) {
    return fail("এই স্ট্যাটাস থেকে ওই ধাপে যাওয়া যায় না");
  }
  await db
    .update(orders)
    .set({
      status: input.to,
      returnReason:
        input.to === "returned" || input.to === "cancelled"
          ? cleanText(input.returnReason ?? "", 120) || order.returnReason
          : order.returnReason,
      courier: cleanText(input.courier ?? "", 60) || order.courier,
      tracking: cleanText(input.tracking ?? "", 60) || order.tracking,
      updatedAt: new Date(),
    })
    .where(eq(orders.id, order.id));
  // বাতিল/রিটার্ন হলে স্টক ফেরত
  if (input.to === "cancelled" || input.to === "returned") {
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
    for (const it of items) {
      if (it.productId) {
        await db
          .update(products)
          .set({ stock: sql`${products.stock} + ${it.quantity}` })
          .where(and(eq(products.id, it.productId), eq(products.shopId, user.shopId)));
      }
    }
  }
  revalidatePath("/orders");
  revalidatePath(`/orders/${input.code}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

// ---------- Products ----------
export async function createProductAction(input: {
  name: string; price: number; cost: number; stock: number;
}): Promise<ActionResult> {
  const name = cleanText(input.name, 160);
  const price = cleanAmount(input.price);
  const cost = cleanAmount(input.cost);
  const stock = cleanAmount(input.stock, 1_000_000);
  if (!name || price === null || price <= 0) return fail("পণ্যের নাম আর দাম দিন");
  if (cost === null || stock === null) return fail("কেনা দাম/স্টক ঠিক করুন");
  const db = getDb();
  const user = await getCurrentUser();
  if (!db || !user?.shopId) return { ok: true, id: "mock" };
  const [p] = await db
    .insert(products)
    .values({ shopId: user.shopId, name, price, cost, stock })
    .returning();
  revalidatePath("/products");
  return { ok: true, id: p.id };
}

export async function updateProductAction(input: {
  id: string; name: string; price: number; cost: number; stock: number;
}): Promise<ActionResult> {
  const name = cleanText(input.name, 160);
  const price = cleanAmount(input.price);
  const cost = cleanAmount(input.cost);
  const stock = cleanAmount(input.stock, 1_000_000);
  if (!name || price === null || price <= 0) return fail("পণ্যের নাম আর দাম দিন");
  if (cost === null || stock === null) return fail("কেনা দাম/স্টক ঠিক করুন");
  const db = getDb();
  const user = await getCurrentUser();
  if (!db || !user?.shopId) return { ok: true };
  const updated = await db
    .update(products)
    .set({ name, price, cost, stock })
    .where(and(eq(products.id, input.id), eq(products.shopId, user.shopId)))
    .returning({ id: products.id });
  if (!updated.length) return fail("পণ্য পাওয়া যায়নি");
  revalidatePath("/products");
  return { ok: true };
}

export async function deleteProductAction(id: string): Promise<ActionResult> {
  const db = getDb();
  const user = await getCurrentUser();
  if (!db || !user?.shopId) return { ok: true };
  // soft delete — পুরনো অর্ডারের ইতিহাস ঠিক থাকে
  const updated = await db
    .update(products)
    .set({ active: false })
    .where(and(eq(products.id, id), eq(products.shopId, user.shopId)))
    .returning({ id: products.id });
  if (!updated.length) return fail("পণ্য পাওয়া যায়নি");
  revalidatePath("/products");
  return { ok: true };
}

// ---------- Settings + payment submit ----------
export async function updateSettingsAction(input: {
  name: string; phone: string; bkash: string; courier: string;
  deliveryInside: number; deliveryOutside: number;
}): Promise<ActionResult> {
  const name = cleanText(input.name, 120);
  const phone = cleanText(input.phone, 20);
  const bkash = cleanText(input.bkash, 20);
  const courier = cleanText(input.courier, 60);
  const inside = cleanAmount(input.deliveryInside, 100_000);
  const outside = cleanAmount(input.deliveryOutside, 100_000);
  if (!name) return fail("দোকানের নাম দিন");
  if (phone && !phoneOk(phone)) return fail("সঠিক মোবাইল নম্বর দিন");
  if (bkash && !phoneOk(bkash)) return fail("সঠিক bKash নম্বর দিন");
  if (inside === null || outside === null) return fail("ডেলিভারি চার্জ ঠিক করুন");
  const db = getDb();
  const user = await getCurrentUser();
  if (!db || !user?.shopId) return { ok: true };
  await db
    .update(shops)
    .set({
      name, phone: phone || null, bkashNumber: bkash || null,
      defaultCourier: courier || "Steadfast",
      deliveryChargeInside: inside, deliveryChargeOutside: outside,
    })
    .where(and(eq(shops.id, user.shopId), eq(shops.ownerId, user.id)));
  revalidatePath("/settings");
  return { ok: true };
}

export async function submitPaymentAction(input: {
  packageId: string; method: string; trxId: string;
}): Promise<ActionResult> {
  const method = cleanText(input.method, 20);
  const trxId = cleanText(input.trxId, 40);
  if (method !== "bKash" && method !== "Nagad") return fail("bKash বা Nagad বাছুন");
  if (trxId.length < 6) return fail("সঠিক TrxID দিন");
  const db = getDb();
  const user = await getCurrentUser();
  if (!db || !user?.shopId) return { ok: true };
  const [pkg] = await db.select().from(packages).where(eq(packages.id, input.packageId)).limit(1);
  if (!pkg) return fail("প্যাকেজ পাওয়া যায়নি");
  await db.insert(payments).values({
    shopId: user.shopId, packageId: pkg.id, amount: pkg.price,
    method, trxId, status: "pending",
  });
  revalidatePath("/settings");
  return { ok: true };
}

// ---------- Admin ----------
async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") return null;
  return user;
}

export async function adminApprovePaymentAction(paymentId: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return fail("শুধু অ্যাডমিন এই কাজ করতে পারবেন");
  const db = getDb();
  if (!db) return { ok: true };
  const [payment] = await db.select().from(payments).where(eq(payments.id, paymentId)).limit(1);
  if (!payment || payment.status !== "pending") return fail("পেমেন্ট পাওয়া যায়নি বা আগেই যাচাই হয়েছে");
  await db
    .update(payments)
    .set({ status: "approved", reviewedBy: admin.id, reviewedAt: new Date() })
    .where(eq(payments.id, paymentId));
  const ends = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const [existing] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.shopId, payment.shopId))
    .limit(1);
  if (existing) {
    await db
      .update(subscriptions)
      .set({ packageId: payment.packageId, status: "active", endsAt: ends, updatedAt: new Date() })
      .where(eq(subscriptions.id, existing.id));
  } else {
    await db.insert(subscriptions).values({
      shopId: payment.shopId, packageId: payment.packageId, status: "active", endsAt: ends,
    });
  }
  revalidatePath("/admin");
  return { ok: true };
}

export async function adminRejectPaymentAction(paymentId: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return fail("শুধু অ্যাডমিন এই কাজ করতে পারবেন");
  const db = getDb();
  if (!db) return { ok: true };
  await db
    .update(payments)
    .set({ status: "rejected", reviewedBy: admin.id, reviewedAt: new Date() })
    .where(and(eq(payments.id, paymentId), eq(payments.status, "pending")));
  revalidatePath("/admin");
  return { ok: true };
}

export async function adminToggleSubscriptionAction(shopId: string, active: boolean): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return fail("শুধু অ্যাডমিন এই কাজ করতে পারবেন");
  const db = getDb();
  if (!db) return { ok: true };
  const [existing] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.shopId, shopId))
    .limit(1);
  if (!existing) return fail("এই দোকানের প্যাকেজ পাওয়া যায়নি");
  await db
    .update(subscriptions)
    .set({
      status: active ? "active" : "inactive",
      endsAt: active ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) : existing.endsAt,
      updatedAt: new Date(),
    })
    .where(eq(subscriptions.id, existing.id));
  revalidatePath("/admin");
  return { ok: true };
}
