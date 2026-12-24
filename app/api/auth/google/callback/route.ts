import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { exchangeGoogleCode, googleConfigured, verifyGoogleIdToken, GOOGLE_STATE_COOKIE } from "@/lib/google";
import { getDb } from "@/lib/db";
import { shops, subscriptions, users } from "@/lib/db/schema";
import { createSession } from "@/lib/auth";
import { hashPassword } from "@/lib/password";

// Google থেকে ফিরে আসা: state যাচাই → code exchange → ID token যাচাই →
// user খোঁজা/তৈরি (email দিয়ে link) → দোকান না থাকলে দোকান + ১৪ দিন trial → session।
export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  const fail = (code: string) => {
    const res = NextResponse.redirect(`${origin}/login?error=${code}`);
    res.cookies.delete(GOOGLE_STATE_COOKIE);
    return res;
  };

  const db = getDb();
  if (!googleConfigured() || !db) return fail("google-not-configured");

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const savedState = req.cookies.get(GOOGLE_STATE_COOKIE)?.value;
  if (!code || !state || !savedState || state !== savedState) {
    return fail("google-state");
  }

  const idToken = await exchangeGoogleCode(origin, code);
  if (!idToken) return fail("google-exchange");
  const profile = await verifyGoogleIdToken(idToken);
  if (!profile) return fail("google-verify");

  let [user] = await db.select().from(users).where(eq(users.email, profile.email)).limit(1);
  if (!user) {
    // Google user-এর password login নেই — অজানা random hash বসানো হয় (default password নয়)।
    [user] = await db
      .insert(users)
      .values({
        name: profile.name,
        email: profile.email,
        passwordHash: hashPassword(randomBytes(32).toString("base64url")),
        role: "seller",
      })
      .returning();
  }

  const [shop] = await db.select().from(shops).where(eq(shops.ownerId, user.id)).limit(1);
  if (!shop) {
    const [newShop] = await db
      .insert(shops)
      .values({ ownerId: user.id, name: `${profile.name}-এর দোকান` })
      .returning();
    await db.insert(subscriptions).values({
      shopId: newShop.id,
      status: "trial",
      endsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    });
  }

  await createSession(user.id);
  const res = NextResponse.redirect(`${origin}/dashboard`);
  res.cookies.delete(GOOGLE_STATE_COOKIE);
  return res;
}
