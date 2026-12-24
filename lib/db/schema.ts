import {
  pgTable, pgEnum, uuid, text, integer, boolean, timestamp, uniqueIndex, index,
} from "drizzle-orm/pg-core";

export const userRole = pgEnum("user_role", ["seller", "admin"]);
export const orderStatus = pgEnum("order_status", [
  "new", "confirmed", "shipped", "delivered", "returned", "cancelled",
]);
export const paymentStatus = pgEnum("payment_status", ["pending", "approved", "rejected"]);
export const subscriptionStatus = pgEnum("subscription_status", ["trial", "active", "inactive"]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  passwordHash: text("password_hash").notNull(),
  role: userRole("role").notNull().default("seller"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const sessions = pgTable("sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("sessions_user_idx").on(t.userId)]);

export const packages = pgTable("packages", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
  price: integer("price").notNull(), // মাসিক দাম, টাকায়
  orderLimit: integer("order_limit"), // null = আনলিমিটেড
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const shops = pgTable("shops", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerId: uuid("owner_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  phone: text("phone"),
  bkashNumber: text("bkash_number"),
  defaultCourier: text("default_courier").notNull().default("Steadfast"),
  deliveryChargeInside: integer("delivery_charge_inside").notNull().default(60),
  deliveryChargeOutside: integer("delivery_charge_outside").notNull().default(120),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("shops_owner_idx").on(t.ownerId)]);

export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  shopId: uuid("shop_id").notNull().references(() => shops.id, { onDelete: "cascade" }),
  packageId: uuid("package_id").references(() => packages.id),
  status: subscriptionStatus("status").notNull().default("trial"),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull().defaultNow(),
  endsAt: timestamp("ends_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("subscriptions_shop_idx").on(t.shopId)]);

export const payments = pgTable("payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  shopId: uuid("shop_id").notNull().references(() => shops.id, { onDelete: "cascade" }),
  packageId: uuid("package_id").references(() => packages.id),
  amount: integer("amount").notNull(),
  method: text("method").notNull(), // bKash / Nagad
  trxId: text("trx_id").notNull(),
  status: paymentStatus("status").notNull().default("pending"),
  reviewedBy: uuid("reviewed_by").references(() => users.id),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("payments_shop_idx").on(t.shopId), index("payments_status_idx").on(t.status)]);

export const customers = pgTable("customers", {
  id: uuid("id").primaryKey().defaultRandom(),
  shopId: uuid("shop_id").notNull().references(() => shops.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  address: text("address"),
  district: text("district"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex("customers_shop_phone_idx").on(t.shopId, t.phone)]);

export const products = pgTable("products", {
  id: uuid("id").primaryKey().defaultRandom(),
  shopId: uuid("shop_id").notNull().references(() => shops.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  price: integer("price").notNull(),
  cost: integer("cost").notNull().default(0),
  stock: integer("stock").notNull().default(0),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("products_shop_idx").on(t.shopId)]);

export const orders = pgTable("orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  shopId: uuid("shop_id").notNull().references(() => shops.id, { onDelete: "cascade" }),
  customerId: uuid("customer_id").notNull().references(() => customers.id),
  code: text("code").notNull(), // যেমন ORD-1042, দোকান অনুযায়ী unique
  status: orderStatus("status").notNull().default("new"),
  address: text("address").notNull(),
  district: text("district").notNull(),
  deliveryCharge: integer("delivery_charge").notNull().default(0),
  advancePaid: integer("advance_paid").notNull().default(0),
  courier: text("courier"),
  tracking: text("tracking"),
  courierConsignmentId: text("courier_consignment_id"),
  courierStatus: text("courier_status"),
  returnReason: text("return_reason"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  uniqueIndex("orders_shop_code_idx").on(t.shopId, t.code),
  index("orders_shop_status_idx").on(t.shopId, t.status),
  index("orders_shop_created_idx").on(t.shopId, t.createdAt),
]);

export const orderItems = pgTable("order_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  productId: uuid("product_id").references(() => products.id, { onDelete: "set null" }),
  name: text("name").notNull(), // snapshot — পণ্যের নাম বদলালেও অর্ডার ঠিক থাকবে
  price: integer("price").notNull(),
  cost: integer("cost").notNull().default(0),
  quantity: integer("quantity").notNull().default(1),
}, (t) => [index("order_items_order_idx").on(t.orderId)]);
