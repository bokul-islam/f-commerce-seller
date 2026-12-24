// Steadfast Courier API client (server-only — কখনো client component থেকে import নয়)।
// ডকুমেন্টেশন: Steadfast API V1, base https://portal.packzy.com/api/v1
// Auth header: Api-Key + Secret-Key। Key শুধু env থেকে আসে, code-এ কখনো নয়,
// log-এও কখনো ছাপা হয় না।
// নোট: live merchant key ছাড়া এই client আসল API-র বিরুদ্ধে যাচাই করা হয়নি —
// public API documentation অনুযায়ী বানানো। Sandbox নেই; live key দিয়ে বুকিং মানেই আসল পার্সেল।

import type { OrderStatus } from "./mock-data";

const BASE_URL = process.env.STEADFAST_BASE_URL || "https://portal.packzy.com/api/v1";

export function steadfastConfigured(): boolean {
  return Boolean(process.env.STEADFAST_API_KEY && process.env.STEADFAST_SECRET_KEY);
}

export type CourierResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export interface Consignment {
  consignmentId: string;
  trackingCode: string;
  status: string;
}

function headers(): Record<string, string> {
  return {
    "Api-Key": process.env.STEADFAST_API_KEY ?? "",
    "Secret-Key": process.env.STEADFAST_SECRET_KEY ?? "",
    "Content-Type": "application/json",
  };
}

async function call(path: string, init?: RequestInit): Promise<CourierResult<Record<string, unknown>>> {
  if (!steadfastConfigured()) {
    return { ok: false, error: "কুরিয়ার API key বসানো হয়নি — Settings-এ নির্দেশনা দেখুন" };
  }
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      ...init,
      headers: { ...headers(), ...(init?.headers ?? {}) },
      signal: AbortSignal.timeout(20_000),
      cache: "no-store",
    });
  } catch {
    return { ok: false, error: "Steadfast সার্ভারে পৌঁছানো যায়নি — ইন্টারনেট/সার্ভার সমস্যা হতে পারে, একটু পরে আবার চেষ্টা করুন" };
  }
  let body: Record<string, unknown> = {};
  try {
    body = (await res.json()) as Record<string, unknown>;
  } catch {
    /* JSON না এলে নিচের generic error */
  }
  if (!res.ok || (typeof body.status === "number" && body.status !== 200)) {
    const msg = typeof body.message === "string" ? body.message : "";
    if (res.status === 401 || res.status === 403) {
      return { ok: false, error: "Steadfast API key/secret মিলছে না — Vercel env-এ STEADFAST_API_KEY ও STEADFAST_SECRET_KEY যাচাই করুন" };
    }
    if (res.status === 429) {
      return { ok: false, error: "Steadfast সাময়িকভাবে অনুরোধ আটকে দিয়েছে (rate limit) — কিছুক্ষণ পরে চেষ্টা করুন" };
    }
    return { ok: false, error: `Steadfast বুকিং হয়নি${msg ? `: ${msg}` : ""}` };
  }
  return { ok: true, data: body };
}

export async function createSteadfastConsignment(input: {
  invoice: string;
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  codAmount: number;
  note?: string;
}): Promise<CourierResult<Consignment>> {
  const res = await call("/create_order", {
    method: "POST",
    body: JSON.stringify({
      invoice: input.invoice.slice(0, 100),
      recipient_name: input.recipientName.slice(0, 100),
      recipient_phone: input.recipientPhone,
      recipient_address: input.recipientAddress.slice(0, 490),
      cod_amount: Math.max(0, Math.round(input.codAmount)),
      ...(input.note ? { note: input.note.slice(0, 480) } : {}),
    }),
  });
  if (!res.ok) return res;
  const c = (res.data.consignment ?? {}) as Record<string, unknown>;
  const trackingCode = typeof c.tracking_code === "string" ? c.tracking_code : "";
  if (!trackingCode) {
    return { ok: false, error: "Steadfast উত্তর দিয়েছে কিন্তু tracking code পাওয়া যায়নি — Steadfast প্যানেলে invoice দিয়ে যাচাই করুন" };
  }
  return {
    ok: true,
    data: {
      consignmentId: String(c.consignment_id ?? ""),
      trackingCode,
      status: typeof c.status === "string" ? c.status : "in_review",
    },
  };
}

export async function getSteadfastStatusByTracking(
  trackingCode: string,
): Promise<CourierResult<{ deliveryStatus: string }>> {
  const res = await call(`/status_by_trackingcode/${encodeURIComponent(trackingCode)}`);
  if (!res.ok) return res;
  const deliveryStatus =
    typeof res.data.delivery_status === "string" ? res.data.delivery_status : "";
  if (!deliveryStatus) {
    return { ok: false, error: "Steadfast থেকে ডেলিভারি স্ট্যাটাস পাওয়া যায়নি" };
  }
  return { ok: true, data: { deliveryStatus } };
}

// Steadfast delivery_status → আমাদের অর্ডার স্ট্যাটাস।
// approval_pending অবস্থাগুলোতে এখনো চূড়ান্ত নয়, তাই null (shipped-ই থাকবে)।
export function mapSteadfastStatus(deliveryStatus: string): OrderStatus | null {
  switch (deliveryStatus.trim().toLowerCase()) {
    case "delivered":
    case "partial_delivered":
      return "delivered";
    case "cancelled":
      return "returned";
    default:
      return null;
  }
}

export const steadfastStatusLabel: Record<string, string> = {
  in_review: "Steadfast যাচাই করছে",
  pending: "ডেলিভারির অপেক্ষায়",
  delivered_approval_pending: "ডেলিভারি হয়েছে, অনুমোদনের অপেক্ষায়",
  partial_delivered_approval_pending: "আংশিক ডেলিভারি, অনুমোদনের অপেক্ষায়",
  cancelled_approval_pending: "বাতিল, অনুমোদনের অপেক্ষায়",
  unknown_approval_pending: "অজানা অবস্থা, অনুমোদনের অপেক্ষায়",
  delivered: "ডেলিভারি হয়েছে",
  partial_delivered: "আংশিক ডেলিভারি হয়েছে",
  cancelled: "বাতিল/রিটার্ন",
  hold: "হোল্ডে আছে",
  unknown: "অজানা — Steadfast সাপোর্টে যোগাযোগ করুন",
};
