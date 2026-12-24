"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Card, PageHeader, StatusBadge, RiskBadge, btnPrimary, inputCls } from "@/components/ui";
import { cod, riskFromOrders, statusLabel, taka, type Order, type OrderStatus } from "@/lib/mock-data";

const filters: Array<{ key: OrderStatus | "all"; label: string }> = [
  { key: "all", label: "সব" },
  { key: "new", label: statusLabel.new },
  { key: "confirmed", label: statusLabel.confirmed },
  { key: "shipped", label: statusLabel.shipped },
  { key: "delivered", label: statusLabel.delivered },
  { key: "returned", label: statusLabel.returned },
  { key: "cancelled", label: statusLabel.cancelled },
];

export default function OrdersClient({ orders }: { orders: Order[] }) {
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [query, setQuery] = useState("");

  const list = useMemo(
    () =>
      orders.filter(
        (o) =>
          (filter === "all" || o.status === filter) &&
          (query === "" ||
            o.phone.includes(query) ||
            o.customer.includes(query) ||
            o.id.toLowerCase().includes(query.toLowerCase()))
      ),
    [filter, query, orders]
  );

  return (
    <div>
      <PageHeader
        title="অর্ডার"
        action={<Link href="/orders/new" className={btnPrimary}>+ নতুন অর্ডার</Link>}
      />
      <input
        className={inputCls}
        placeholder="মোবাইল নম্বর, নাম বা অর্ডার আইডি দিয়ে খুঁজুন"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="mt-3 flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
              filter === f.key ? "bg-emerald-600 text-white" : "border border-gray-300 bg-white text-gray-700"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-3">
        {list.length === 0 && (
          <Card className="py-10 text-center text-gray-500">কোনো অর্ডার পাওয়া যায়নি। ফিল্টার বা সার্চ বদলে দেখুন।</Card>
        )}
        {list.map((o) => {
          const r = riskFromOrders(orders, o.phone);
          return (
            <Link key={o.id} href={`/orders/${o.id}`} className="block">
              <Card className="transition hover:border-emerald-300">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold">{o.customer} <span className="text-sm font-normal text-gray-500">{o.phone}</span></p>
                    <p className="text-sm text-gray-600">{o.product}</p>
                    <p className="text-xs text-gray-500">{o.id} · {o.district} · {o.date}{o.courier ? ` · ${o.courier}` : ""}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <p className="font-bold">{taka(cod(o))} <span className="text-xs font-normal text-gray-500">COD</span></p>
                    <div className="flex gap-1.5">
                      <RiskBadge label={r.label} color={r.color} />
                      <StatusBadge status={o.status} />
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
