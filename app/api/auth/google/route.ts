import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { googleAuthUrl, googleConfigured, GOOGLE_STATE_COOKIE } from "@/lib/google";
import { getDb } from "@/lib/db";


// Google login শুরু: state cookie বসিয়ে Google consent পেজে পাঠানো (CSRF সুরক্ষা)।
export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  if (!googleConfigured() || !getDb()) {
    return NextResponse.redirect(`${origin}/login?error=google-not-configured`);
  }
  const state = randomBytes(24).toString("base64url");
  const res = NextResponse.redirect(googleAuthUrl(origin, state));
  res.cookies.set(GOOGLE_STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 10 * 60,
  });
  return res;
}
