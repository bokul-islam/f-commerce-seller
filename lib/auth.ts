import { cookies } from "next/headers";
import { eq, gt, and } from "drizzle-orm";
import { getDb } from "./db";
import { sessions, shops, users } from "./db/schema";
import { hashToken, newSessionToken } from "./password";

export const SESSION_COOKIE = "sellerops_session";
const SESSION_DAYS = 30;

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: "seller" | "admin";
  shopId: string | null;
  shopName: string;
  demo: boolean; // true = DATABASE_URL নেই, mock মোড
}

// DB না থাকলে demo ব্যবহারকারী — live site আগের মতোই চলবে।
const DEMO_USER: CurrentUser = {
  id: "demo",
  name: "রফিকুল ইসলাম",
  email: "demo@sellerops.demo",
  role: "admin",
  shopId: "demo-shop",
  shopName: "ঢাকা ফ্যাশন হাউস",
  demo: true,
};

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const db = getDb();
  if (!db) return DEMO_USER;
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const rows = await db
    .select({ user: users })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(and(eq(sessions.tokenHash, hashToken(token)), gt(sessions.expiresAt, new Date())))
    .limit(1);
  const user = rows[0]?.user;
  if (!user) return null;
  const shopRows = await db
    .select()
    .from(shops)
    .where(eq(shops.ownerId, user.id))
    .limit(1);
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    shopId: shopRows[0]?.id ?? null,
    shopName: shopRows[0]?.name ?? "আমার দোকান",
    demo: false,
  };
}

export async function createSession(userId: string) {
  const db = getDb();
  if (!db) return;
  const { token, tokenHash } = newSessionToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await db.insert(sessions).values({ userId, tokenHash, expiresAt });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const db = getDb();
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (db && token) {
    await db.delete(sessions).where(eq(sessions.tokenHash, hashToken(token)));
  }
  jar.delete(SESSION_COOKIE);
}
