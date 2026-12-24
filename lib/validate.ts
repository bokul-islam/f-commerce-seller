import { districts, type OrderStatus } from "./mock-data";

// বাংলাদেশি মোবাইল নম্বর স্বাভাবিক রূপে আনা: +8801…, 8801…, স্পেস/ড্যাশসহ
// লেখা নম্বর → 01XXXXXXXXX। ঠিক না হলে null।
export function normalizePhone(p: string): string | null {
  let d = p.replace(/[\s\-()]/g, "");
  if (d.startsWith("+880")) d = "0" + d.slice(4);
  else if (d.startsWith("880")) d = "0" + d.slice(3);
  return /^01[3-9]\d{8}$/.test(d) ? d : null;
}

export const phoneOk = (p: string) => normalizePhone(p) !== null;
export const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());
export const districtOk = (d: string) => districts.includes(d.trim());

export function cleanText(v: unknown, max = 300): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export function cleanAmount(v: unknown, max = 10_000_000): number | null {
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isFinite(n) || n < 0 || n > max) return null;
  return Math.round(n);
}

// কোন স্ট্যাটাস থেকে কোথায় যাওয়া যায়
export const allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
  new: ["confirmed", "cancelled"],
  confirmed: ["shipped", "cancelled"],
  shipped: ["delivered", "returned"],
  delivered: [],
  returned: [],
  cancelled: [],
};

export const canTransition = (from: OrderStatus, to: OrderStatus) =>
  allowedTransitions[from]?.includes(to) ?? false;

export const returnReasonOptions = [
  "ফোন ধরে নাই",
  "নিতে চায় নাই",
  "ঠিকানা ভুল",
  "দেরিতে ডেলিভারি",
  "পণ্যে সমস্যা",
  "কাস্টমার বাতিল করেছে",
  "কুরিয়ার থেকে রিটার্ন",
  "অন্যান্য",
];
