"use client";

import { useMemo, useState } from "react";
import { Card, PageHeader, RiskBadge, inputCls } from "@/components/ui";
import { historyFromOrders, riskFromHistory, type Order } from "@/lib/mock-data";

export default function CustomersClient({ orders }: { orders: Order[] }) {
  const [query, setQuery] = useState("");
  const customers = useMemo(() => {
    const phones = [...new Set(orders.map((o) => o.phone))];
    return phones
      .map((p) => { const h = historyFromOrders(orders, p); return { ...h, risk: riskFromHistory(h) }; })
      .filter((c) => query === "" || c.phone.includes(query) || c.name.includes(query))
      .sort((a, b) => b.total - a.total);
  }, [query, orders]);

  return (
    <div>
      <PageHeader title="কাস্টমার" />
      <input className={inputCls} placeholder="নাম বা মোবাইল নম্বর দিয়ে খুঁজুন" value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="mt-4 space-y-3">
        {customers.map((c) => (
          <Card key={c.phone}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-bold">{c.name}</p>
                <p className="text-sm text-gray-500">{c.phone}</p>
              </div>
              <RiskBadge label={c.risk.label} color={c.risk.color} />
            </div>
            <p className="mt-2 text-sm text-gray-600">
              অর্ডার {c.total}টি · ডেলিভারি {c.delivered} · রিটার্ন {c.returned} · বাতিল {c.cancelled}
            </p>
          </Card>
        ))}
        {customers.length === 0 && <Card className="py-10 text-center text-gray-500">কোনো কাস্টমার পাওয়া যায়নি।</Card>}
      </div>
    </div>
  );
}
