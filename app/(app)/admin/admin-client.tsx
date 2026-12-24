"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, PageHeader, StatCard } from "@/components/ui";
import { taka } from "@/lib/mock-data";
import type { AdminPayment, AdminSeller } from "@/lib/data";
import {
  adminApprovePaymentAction, adminRejectPaymentAction, adminToggleSubscriptionAction,
} from "@/lib/actions";

export default function AdminClient({ sellers: initialSellers, payments: initialPayments, mrr, demo }: {
  sellers: AdminSeller[];
  payments: AdminPayment[];
  mrr: number;
  demo: boolean;
}) {
  const router = useRouter();
  const [sellers, setSellers] = useState(initialSellers);
  const [payments, setPayments] = useState(initialPayments);
  const [error, setError] = useState("");
  const active = sellers.filter((s) => s.active).length;

  async function approvePayment(id: string, shop: string) {
    const res = await adminApprovePaymentAction(id);
    if (!res.ok) return setError(res.error ?? "অনুমোদন হয়নি");
    setError("");
    setPayments(payments.filter((p) => p.id !== id));
    setSellers(sellers.map((s) => (s.shop === shop ? { ...s, active: true } : s)));
    if (!demo) router.refresh();
  }

  async function rejectPayment(id: string) {
    const res = await adminRejectPaymentAction(id);
    if (!res.ok) return setError(res.error ?? "বাতিল হয়নি");
    setPayments(payments.filter((p) => p.id !== id));
    if (!demo) router.refresh();
  }

  async function toggleSeller(shopId: string, next: boolean) {
    const res = await adminToggleSubscriptionAction(shopId, next);
    if (!res.ok) return setError(res.error ?? "পরিবর্তন হয়নি");
    setSellers(sellers.map((x) => (x.shopId === shopId ? { ...x, active: next } : x)));
    if (!demo) router.refresh();
  }

  return (
    <div>
      <PageHeader title="অ্যাডমিন ড্যাশবোর্ড" />
      <p className="-mt-2 mb-4 text-sm text-gray-500">শুধু অ্যাডমিন দেখতে পাবেন।{demo ? " Demo মোডে mock ডেটা দেখাচ্ছে।" : ""}</p>
      {error && <p className="mb-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard title="মোট সেলার" value={`${sellers.length}জন`} accent="text-blue-700" />
        <StatCard title="সক্রিয় প্যাকেজ" value={`${active}জন`} accent="text-emerald-700" />
        <StatCard title="মাসিক আয় (MRR)" value={taka(mrr)} sub="সক্রিয় প্যাকেজ থেকে" accent="text-emerald-700" />
        <StatCard title="পেমেন্ট যাচাই বাকি" value={`${payments.length}টি`} accent="text-orange-600" />
      </div>

      <Card className="mt-4 border-amber-200 bg-amber-50">
        <h2 className="font-bold">💳 পেমেন্ট যাচাই — bKash/Nagad TrxID মিলিয়ে অনুমোদন দিন</h2>
        {payments.length === 0 ? (
          <p className="mt-2 text-sm text-gray-600">কোনো পেমেন্ট বাকি নেই। ✓</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {payments.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-3.5 py-3">
                <div>
                  <p className="font-semibold">{p.shop} · {taka(p.amount)}</p>
                  <p className="text-sm text-gray-500">{p.method} · TrxID: {p.trx} · {p.date}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => approvePayment(p.id, p.shop)} className="rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white">
                    অনুমোদন ও চালু করুন
                  </button>
                  <button onClick={() => rejectPayment(p.id)} className="rounded-xl border border-red-200 px-4 py-2 font-semibold text-red-700">
                    বাতিল
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="mt-4">
        <h2 className="font-bold">সব সেলার</h2>
        <div className="mt-3 space-y-3">
          {sellers.map((s) => (
            <div key={s.shopId} className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3 last:border-0 last:pb-0">
              <div>
                <p className="font-semibold">{s.shop}</p>
                <p className="text-sm text-gray-500">{s.owner}{s.email ? ` · ${s.email}` : ""} · {s.phone} · {s.plan} · মোট {s.orders} অর্ডার · যোগ দিয়েছেন {s.joined}</p>
              </div>
              <button
                onClick={() => toggleSeller(s.shopId, !s.active)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${
                  s.active ? "bg-green-100 text-green-800" : "bg-gray-200 text-gray-600"
                }`}
              >
                {s.active ? "সক্রিয় — বন্ধ করতে চাপুন" : "বন্ধ — চালু করতে চাপুন"}
              </button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
