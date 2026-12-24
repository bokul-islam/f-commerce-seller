"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, PageHeader, StatusBadge, RiskBadge, btnPrimary, btnGhost, inputCls } from "@/components/ui";
import {
  cod, profit, taka,
  type CustomerHistory, type Order, type OrderStatus, type Risk,
} from "@/lib/mock-data";
import { updateOrderStatusAction } from "@/lib/actions";
import { returnReasonOptions } from "@/lib/validate";

const nextStatus: Partial<Record<OrderStatus, { to: OrderStatus; label: string }>> = {
  new: { to: "confirmed", label: "কনফার্ম করুন" },
  confirmed: { to: "shipped", label: "কুরিয়ারে পাঠান" },
  shipped: { to: "delivered", label: "ডেলিভারি হয়েছে" },
};

export default function OrderDetailClient({ order, history, risk, demo, defaultCourier }: {
  order: Order;
  history: CustomerHistory;
  risk: { risk: Risk; label: string; color: string };
  demo: boolean;
  defaultCourier: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<OrderStatus | null>(null);
  const [booked, setBooked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [returnReason, setReturnReason] = useState(returnReasonOptions[0]);
  const [courier, setCourier] = useState(order.courier ?? defaultCourier);
  const [tracking, setTracking] = useState(order.tracking ?? "");

  const current = status ?? order.status;
  const next = nextStatus[current];

  async function changeStatus(to: OrderStatus) {
    setBusy(true);
    const res = await updateOrderStatusAction({
      code: order.id, to,
      returnReason: to === "returned" || to === "cancelled" ? returnReason : undefined,
      courier: to === "shipped" ? courier : undefined,
      tracking: to === "shipped" ? tracking : undefined,
    });
    setBusy(false);
    if (!res.ok) return setError(res.error ?? "স্ট্যাটাস বদল হয়নি");
    setError("");
    setStatus(to);
    if (!demo) router.refresh();
  }

  return (
    <div>
      <PageHeader title={`অর্ডার ${order.id}`} action={<StatusBadge status={current} />} />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <h2 className="font-bold">কাস্টমার</h2>
            <p className="mt-2 text-lg font-semibold">{order.customer}</p>
            <p className="text-gray-600">{order.phone} · {order.address}, {order.district}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <RiskBadge label={risk.label} color={risk.color} />
              <span className="text-sm text-gray-600">
                আগের অর্ডার {history.total}টি · ডেলিভারি {history.delivered} · রিটার্ন {history.returned} · বাতিল {history.cancelled}
              </span>
            </div>
            <a href={`tel:${order.phone}`} className={`${btnGhost} mt-4`}>📞 কল করুন</a>
          </Card>

          <Card>
            <h2 className="font-bold">পণ্য ও হিসাব</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-gray-500">পণ্য</dt><dd className="font-medium">{order.product}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">দাম</dt><dd>{taka(order.price)}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">ডেলিভারি চার্জ</dt><dd>{taka(order.deliveryCharge)}</dd></div>
              <div className="flex justify-between font-bold"><dt>COD নিতে হবে</dt><dd className="text-emerald-700">{taka(cod(order))}</dd></div>
              <div className="flex justify-between border-t border-gray-200 pt-2">
                <dt className="text-gray-500">আপনার লাভ (দাম − কেনা দাম)</dt>
                <dd className="font-semibold text-emerald-700">{taka(profit(order))}</dd>
              </div>
            </dl>
            {order.returnReason && (
              <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">রিটার্ন/বাতিলের কারণ: {order.returnReason}</p>
            )}
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <h2 className="font-bold">পরবর্তী ধাপ</h2>
            {next ? (
              <button disabled={busy} onClick={() => changeStatus(next.to)} className={`${btnPrimary} mt-3 w-full py-3`}>
                {busy ? "অপেক্ষা করুন…" : next.label}
              </button>
            ) : (
              <p className="mt-2 text-sm text-gray-500">এই অর্ডারের কাজ শেষ।</p>
            )}
            {current === "shipped" && (
              <div className="mt-3 space-y-2">
                <label className="block text-sm font-semibold">রিটার্ন হলে কারণ</label>
                <select className={inputCls} value={returnReason} onChange={(e) => setReturnReason(e.target.value)}>
                  {returnReasonOptions.map((r) => <option key={r}>{r}</option>)}
                </select>
                <button
                  disabled={busy}
                  onClick={() => changeStatus("returned")}
                  className="w-full rounded-xl border border-red-200 bg-white px-4 py-2.5 font-semibold text-red-700 hover:bg-red-50"
                >
                  রিটার্ন এসেছে
                </button>
              </div>
            )}
            {(current === "new" || current === "confirmed") && (
              <button
                disabled={busy}
                onClick={() => changeStatus("cancelled")}
                className="mt-2 w-full rounded-xl border border-red-200 bg-white px-4 py-2.5 font-semibold text-red-700 hover:bg-red-50"
              >
                অর্ডার বাতিল করুন
              </button>
            )}
            {error && <p className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            {demo && <p className="mt-2 text-xs text-gray-400">Demo মোড — স্ট্যাটাস বদল শুধু এই পেজে থাকে।</p>}
          </Card>

          <Card>
            <h2 className="font-bold">কুরিয়ার</h2>
            {order.courier || booked ? (
              <div className="mt-2 text-sm">
                <p><span className="text-gray-500">কুরিয়ার:</span> <span className="font-semibold">{order.courier ?? courier}</span></p>
                <p><span className="text-gray-500">ট্র্যাকিং:</span> {order.tracking ?? tracking ?? "—"}</p>
              </div>
            ) : (
              <div className="mt-2 space-y-2">
                <p className="text-sm text-gray-500">কুরিয়ারে পাঠানোর সময় নাম আর ট্র্যাকিং নম্বর লিখে রাখুন (API বুকিং পরে আসবে)।</p>
                <select className={inputCls} value={courier} onChange={(e) => setCourier(e.target.value)}>
                  <option>Steadfast</option>
                  <option>Pathao</option>
                  <option>RedX</option>
                </select>
                <input className={inputCls} placeholder="ট্র্যাকিং নম্বর (যদি থাকে)" value={tracking} onChange={(e) => setTracking(e.target.value)} />
                {demo && (
                  <button onClick={() => setBooked(true)} className={`${btnGhost} w-full`}>
                    🚚 বুকিং হয়েছে বলে ধরুন (demo)
                  </button>
                )}
              </div>
            )}
          </Card>

          <Card>
            <h2 className="font-bold">ইতিহাস</h2>
            <ul className="mt-2 space-y-1.5 text-sm text-gray-600">
              <li>• অর্ডার এসেছে — {order.date}</li>
              {current !== "new" && <li>• স্ট্যাটাস: {current === "confirmed" ? "কনফার্ম" : current === "shipped" ? "পাঠানো হয়েছে" : current === "delivered" ? "ডেলিভারি হয়েছে" : current === "returned" ? "রিটার্ন" : "বাতিল"}</li>}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
