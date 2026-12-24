import { Card, PageHeader, StatCard } from "@/components/ui";
import { orders, cod, profit, returnReasons, taka, weeklySales } from "@/lib/mock-data";

export default function Reports() {
  const delivered = orders.filter((o) => o.status === "delivered");
  const returned = orders.filter((o) => o.status === "returned");
  const shipped = orders.filter((o) => o.status === "shipped" || o.status === "confirmed");
  const revenue = delivered.reduce((s, o) => s + o.price, 0);
  const totalProfit = delivered.reduce((s, o) => s + profit(o), 0);
  const codPending = shipped.reduce((s, o) => s + cod(o), 0);
  const returnLoss = returned.reduce((s, o) => s + o.deliveryCharge, 0);
  const maxReason = Math.max(...returnReasons.map((r) => r.count));
  const weekOrders = weeklySales.reduce((s, d) => s + d.orders, 0);
  const weekDelivered = weeklySales.reduce((s, d) => s + d.delivered, 0);

  return (
    <div>
      <PageHeader title="রিপোর্ট" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard title="বিক্রি (ডেলিভারি হওয়া)" value={taka(revenue)} accent="text-blue-700" />
        <StatCard title="লাভ (ডেলিভারি হওয়া)" value={taka(totalProfit)} sub="দাম − কেনা দাম" accent="text-emerald-700" />
        <StatCard title="COD আটকে আছে" value={taka(codPending)} sub="কুরিয়ারের কাছে পাওনা" accent="text-orange-600" />
        <StatCard title="রিটার্নে লস" value={taka(returnLoss)} sub="ফেরত আসা পার্সেলের চার্জ" accent="text-red-600" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="font-bold">রিটার্ন কেন হচ্ছে?</h2>
          <p className="mt-0.5 text-sm text-gray-500">সবচেয়ে বড় কারণে ব্যবস্থা নিলেই লস কমবে।</p>
          <div className="mt-4 space-y-3">
            {returnReasons.map((r) => (
              <div key={r.reason}>
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{r.reason}</span>
                  <span className="text-gray-500">{r.count}টি</span>
                </div>
                <div className="mt-1 h-2.5 rounded-full bg-gray-100">
                  <div className="h-2.5 rounded-full bg-red-400" style={{ width: `${(r.count / maxReason) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 rounded-xl bg-amber-50 px-3.5 py-3 text-sm">
            💡 "ফোন ধরে নাই" সবচেয়ে বেশি — পাঠানোর আগে কল লিস্ট থেকে কনফার্ম করলেই এই লসের বড় অংশ বাঁচবে।
          </p>
        </Card>

        <Card>
          <h2 className="font-bold">এই সপ্তাহের সারসংক্ষেপ</h2>
          <dl className="mt-3 space-y-2.5 text-sm">
            <div className="flex justify-between"><dt className="text-gray-500">মোট অর্ডার</dt><dd className="font-semibold">{weekOrders}টি</dd></div>
            <div className="flex justify-between"><dt className="text-gray-500">ডেলিভারি হয়েছে</dt><dd className="font-semibold">{weekDelivered}টি</dd></div>
            <div className="flex justify-between"><dt className="text-gray-500">সফল ডেলিভারির হার</dt><dd className="font-semibold text-emerald-700">{Math.round((weekDelivered / weekOrders) * 100)}%</dd></div>
            <div className="flex justify-between border-t border-gray-200 pt-2.5"><dt className="text-gray-500">Excel-এ হিসাব নামান</dt><dd><button className="font-semibold text-emerald-700 underline">ডাউনলোড (mock)</button></dd></div>
          </dl>
          <p className="mt-3 text-xs text-gray-400">সংখ্যাগুলো mock ডেটা থেকে। Backend এলে আসল হিসাব আসবে।</p>
        </Card>
      </div>
    </div>
  );
}
