import Link from "next/link";
import { Card, PageHeader, StatCard, StatusBadge, RiskBadge, btnPrimary } from "@/components/ui";
import { cod, riskFromOrders, taka } from "@/lib/mock-data";
import { getCurrentUser } from "@/lib/auth";
import { getOrders, weeklyFromOrders } from "@/lib/data";

export default async function Dashboard() {
  const user = await getCurrentUser();
  const orders = await getOrders(user?.shopId ?? null);
  const weeklySales = weeklyFromOrders(orders);
  const isToday = (iso?: string) => {
    if (!iso) return false;
    const d = new Date(iso); const now = new Date();
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
  };
  const today = orders.some((o) => o.createdAt)
    ? orders.filter((o) => isToday(o.createdAt))
    : orders.filter((o) => o.date.startsWith("আজ"));
  const delivered = orders.filter((o) => o.status === "delivered");
  const returned = orders.filter((o) => o.status === "returned");
  const codPending = orders
    .filter((o) => o.status === "shipped" || o.status === "confirmed")
    .reduce((s, o) => s + cod(o), 0);
  const callList = orders.filter((o) => o.status === "new");
  const maxOrders = Math.max(...weeklySales.map((d) => d.orders));

  return (
    <div>
      <PageHeader
        title="ড্যাশবোর্ড"
        action={<Link href="/orders/new" className={btnPrimary}>+ নতুন অর্ডার</Link>}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard title="আজকের অর্ডার" value={`${today.length}টি`} sub={user?.demo ? "demo ডেটা" : "আজকের নতুন অর্ডার"} accent="text-blue-700" />
        <StatCard title="ডেলিভারি হয়েছে" value={`${delivered.length}টি`} sub="সাম্প্রতিক অর্ডার থেকে" accent="text-emerald-700" />
        <StatCard title="রিটার্ন" value={`${returned.length}টি`} sub="কারণ রিপোর্টে দেখুন" accent="text-red-600" />
        <StatCard title="COD আটকে আছে" value={taka(codPending)} sub="কুরিয়ারের কাছে পাওনা" accent="text-orange-600" />
      </div>

      {/* প্রতিযোগীদের কাছে নেই: সকালের কল লিস্ট */}
      <Card className="mt-4 border-amber-200 bg-amber-50">
        <h2 className="font-bold">📞 আজকের কল লিস্ট — কনফার্ম বাকি {callList.length}টি অর্ডার</h2>
        <p className="mt-0.5 text-sm text-gray-600">পাঠানোর আগে কল করে কনফার্ম করুন, রিটার্নের লস কমবে।</p>
        <ul className="mt-3 space-y-2">
          {callList.map((o) => {
            const r = riskFromOrders(orders, o.phone);
            return (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-3.5 py-2.5">
                <div>
                  <p className="font-semibold">{o.customer} <span className="font-normal text-gray-500">· {o.phone}</span></p>
                  <p className="text-sm text-gray-500">{o.product} · COD {taka(cod(o))}</p>
                </div>
                <div className="flex items-center gap-2">
                  <RiskBadge label={r.label} color={r.color} />
                  <a href={`tel:${o.phone}`} className="rounded-xl bg-emerald-600 px-3.5 py-2 font-semibold text-white">কল করুন</a>
                  <Link href={`/orders/${o.id}`} className="rounded-xl border border-gray-300 px-3.5 py-2 font-semibold">দেখুন</Link>
                </div>
              </li>
            );
          })}
        </ul>
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="font-bold">এই সপ্তাহের অর্ডার বনাম ডেলিভারি</h2>
          <div className="mt-4 flex h-36 items-end gap-2">
            {weeklySales.map((d) => (
              <div key={d.day} className="flex flex-1 flex-col items-center gap-1">
                <div className="flex w-full items-end justify-center gap-1">
                  <div className="w-3 rounded-t bg-blue-400" style={{ height: `${(d.orders / maxOrders) * 110}px` }} title={`অর্ডার ${d.orders}`} />
                  <div className="w-3 rounded-t bg-emerald-500" style={{ height: `${(d.delivered / maxOrders) * 110}px` }} title={`ডেলিভারি ${d.delivered}`} />
                </div>
                <span className="text-xs text-gray-500">{d.day}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-gray-500"><span className="text-blue-500">■</span> অর্ডার <span className="ml-2 text-emerald-600">■</span> ডেলিভারি</p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <h2 className="font-bold">সাম্প্রতিক অর্ডার</h2>
            <Link href="/orders" className="text-sm font-semibold text-emerald-700">সব অর্ডার →</Link>
          </div>
          <ul className="mt-3 divide-y divide-gray-100">
            {orders.slice(0, 5).map((o) => (
              <li key={o.id}>
                <Link href={`/orders/${o.id}`} className="flex items-center justify-between gap-2 py-2.5 hover:bg-gray-50">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{o.customer}</p>
                    <p className="truncate text-sm text-gray-500">{o.product} · {taka(cod(o))}</p>
                  </div>
                  <StatusBadge status={o.status} />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
