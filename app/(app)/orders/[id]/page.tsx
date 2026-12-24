"use client";

import Link from "next/link";
import { use, useState } from "react";
import { Card, PageHeader, StatusBadge, RiskBadge, btnPrimary, btnGhost } from "@/components/ui";
import { orders, cod, profit, riskFor, historyFor, taka, type OrderStatus } from "@/lib/mock-data";

const nextStatus: Partial<Record<OrderStatus, { to: OrderStatus; label: string }>> = {
  new: { to: "confirmed", label: "কনফার্ম করুন" },
  confirmed: { to: "shipped", label: "কুরিয়ারে পাঠান" },
  shipped: { to: "delivered", label: "ডেলিভারি হয়েছে" },
};

export default function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const order = orders.find((o) => o.id === id);
  const [status, setStatus] = useState<OrderStatus | null>(null);
  const [booked, setBooked] = useState(false);

  if (!order) {
    return (
      <Card className="py-10 text-center">
        <p className="text-gray-600">অর্ডার পাওয়া যায়নি।</p>
        <Link href="/orders" className={`${btnPrimary} mt-4`}>অর্ডার তালিকায় ফিরুন</Link>
      </Card>
    );
  }

  const current = status ?? order.status;
  const risk = riskFor(order.phone);
  const history = historyFor(order.phone);
  const next = nextStatus[current];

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
              <button onClick={() => setStatus(next.to)} className={`${btnPrimary} mt-3 w-full py-3`}>
                {next.label}
              </button>
            ) : (
              <p className="mt-2 text-sm text-gray-500">এই অর্ডারের কাজ শেষ।</p>
            )}
            {current !== "cancelled" && current !== "delivered" && current !== "returned" && (
              <button
                onClick={() => setStatus("cancelled")}
                className="mt-2 w-full rounded-xl border border-red-200 bg-white px-4 py-2.5 font-semibold text-red-700 hover:bg-red-50"
              >
                অর্ডার বাতিল করুন
              </button>
            )}
            <p className="mt-2 text-xs text-gray-400">স্ট্যাটাস বদল এখন শুধু এই পেজের state-এ থাকে (mock)।</p>
          </Card>

          <Card>
            <h2 className="font-bold">কুরিয়ার</h2>
            {order.courier || booked ? (
              <div className="mt-2 text-sm">
                <p><span className="text-gray-500">কুরিয়ার:</span> <span className="font-semibold">{order.courier ?? "Steadfast"}</span></p>
                <p><span className="text-gray-500">ট্র্যাকিং:</span> {order.tracking ?? "SF00000000 (mock)"}</p>
              </div>
            ) : (
              <>
                <p className="mt-1 text-sm text-gray-500">এখনো বুকিং হয়নি।</p>
                <button onClick={() => setBooked(true)} className={`${btnGhost} mt-3 w-full`}>
                  🚚 Steadfast-এ বুকিং করুন (mock)
                </button>
              </>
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
