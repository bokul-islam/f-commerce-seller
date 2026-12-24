// Google OAuth 2.0 (authorization code flow) — হাতে বানানো, কোনো পেইড সার্ভিস নয়।
// GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET env না থাকলে ফিচার বন্ধ থাকে
// (login পেজে বাটন disabled "শীঘ্রই আসছে")। Secret কখনো log হয় না।

import { createPublicKey, verify as cryptoVerify } from "node:crypto";

export const GOOGLE_STATE_COOKIE = "sellerops_google_state";

export function googleConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

export function googleRedirectUri(origin: string): string {
  return process.env.GOOGLE_REDIRECT_URI || `${origin}/api/auth/google/callback`;
}

export function googleAuthUrl(origin: string, state: string): string {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID ?? "",
    redirect_uri: googleRedirectUri(origin),
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export interface GoogleProfile {
  sub: string;
  email: string;
  name: string;
}

interface Jwk {
  kid?: string;
  kty?: string;
  n?: string;
  e?: string;
}

let jwksCache: { keys: Jwk[]; fetchedAt: number } | null = null;

async function fetchJwks(): Promise<Jwk[]> {
  if (jwksCache && Date.now() - jwksCache.fetchedAt < 60 * 60 * 1000) {
    return jwksCache.keys;
  }
  const res = await fetch("https://www.googleapis.com/oauth2/v3/certs", {
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error("jwks fetch failed");
  const body = (await res.json()) as { keys?: Jwk[] };
  jwksCache = { keys: body.keys ?? [], fetchedAt: Date.now() };
  return jwksCache.keys;
}

const b64urlJson = (s: string) =>
  JSON.parse(Buffer.from(s, "base64url").toString("utf8")) as Record<string, unknown>;

// ID token যাচাই: RS256 signature (Google JWKS), iss, aud, exp, email_verified।
export async function verifyGoogleIdToken(idToken: string): Promise<GoogleProfile | null> {
  try {
    const [headerB64, payloadB64, signatureB64] = idToken.split(".");
    if (!headerB64 || !payloadB64 || !signatureB64) return null;
    const header = b64urlJson(headerB64);
    const payload = b64urlJson(payloadB64);
    if (header.alg !== "RS256") return null;

    const keys = await fetchJwks();
    const jwk = keys.find((k) => k.kid === header.kid);
    if (!jwk || !jwk.n || !jwk.e) return null;
    const publicKey = createPublicKey({
      key: { kty: "RSA", n: jwk.n, e: jwk.e },
      format: "jwk",
    });
    const valid = cryptoVerify(
      "RSA-SHA256",
      Buffer.from(`${headerB64}.${payloadB64}`),
      publicKey,
      Buffer.from(signatureB64, "base64url"),
    );
    if (!valid) return null;

    const iss = payload.iss;
    if (iss !== "https://accounts.google.com" && iss !== "accounts.google.com") return null;
    if (payload.aud !== process.env.GOOGLE_CLIENT_ID) return null;
    if (typeof payload.exp !== "number" || payload.exp * 1000 < Date.now()) return null;
    if (payload.email_verified !== true && payload.email_verified !== "true") return null;
    const email = typeof payload.email === "string" ? payload.email.toLowerCase() : "";
    const sub = typeof payload.sub === "string" ? payload.sub : "";
    if (!email || !sub) return null;
    const name = typeof payload.name === "string" && payload.name ? payload.name : email.split("@")[0];
    return { sub, email, name };
  } catch {
    return null;
  }
}

export async function exchangeGoogleCode(
  origin: string,
  code: string,
): Promise<string | null> {
  try {
    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID ?? "",
        client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
        redirect_uri: googleRedirectUri(origin),
        grant_type: "authorization_code",
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { id_token?: string };
    return body.id_token ?? null;
  } catch {
    return null;
  }
}
