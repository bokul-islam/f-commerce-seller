"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, PageHeader, btnPrimary, inputCls } from "@/components/ui";
import { taka } from "@/lib/mock-data";
import { submitPaymentAction, updateSettingsAction } from "@/lib/actions";
import type { PackageOption, ShopSettings } from "@/lib/data";

export default function SettingsClient({ settings, packages, demo, courierConfigured, googleConfigured }: {
  settings: ShopSettings;
  packages: PackageOption[];
  demo: boolean;
  courierConfigured: boolean;
  googleConfigured: boolean;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [shop, setShop] = useState({
    name: settings.name, phone: settings.phone, bkash: settings.bkash, courier: settings.courier,
    deliveryInside: settings.deliveryInside, deliveryOutside: settings.deliveryOutside,
  });
  const [pay, setPay] = useState({ packageId: packages[1]?.id ?? packages[0]?.id ?? "", method: "bKash", trxId: "" });
  const [payMsg, setPayMsg] = useState("");
  const usage = settings.orderLimit
    ? Math.min(100, Math.round((settings.ordersThisMonth / settings.orderLimit) * 100))
    : 0;

  async function save() {
    const res = await updateSettingsAction(shop);
    if (!res.ok) { setSaved(false); return setError(res.error ?? "সেভ হয়নি"); }
    setError("");
    setSaved(true);
    if (!demo) router.refresh();
  }

  async function submitPay() {
    const res = await submitPaymentAction(pay);
    if (!res.ok) return setPayMsg(res.error ?? "পেমেন্ট জমা হয়নি");
    setPayMsg("✓ পেমেন্ট জমা হয়েছে — অ্যাডমিন TrxID যাচাই করে প্যাকেজ চালু করে দেবেন।");
    setPay({ ...pay, trxId: "" });
  }

  return (
    <div>
      <PageHeader title="সেটিংস" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="font-bold">দোকানের তথ্য</h2>
          <div className="mt-3 space-y-3">
            <div>
              <label className="mb-1 block text-sm font-semibold">দোকান / পেজের নাম</label>
              <input className={inputCls} value={shop.name} onChange={(e) => setShop({ ...shop, name: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold">যোগাযোগের মোবাইল</label>
              <input className={inputCls} value={shop.phone} onChange={(e) => setShop({ ...shop, phone: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold">bKash নম্বর (অগ্রিম নেওয়ার জন্য)</label>
              <input className={inputCls} value={shop.bkash} onChange={(e) => setShop({ ...shop, bkash: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold">ডিফল্ট কুরিয়ার</label>
              <select className={inputCls} value={shop.courier} onChange={(e) => setShop({ ...shop, courier: e.target.value })}>
                <option>Steadfast</option>
                <option>Pathao</option>
                <option>RedX</option>
              </select>
              <p className="mt-1 text-xs text-gray-400">
                {courierConfigured
                  ? "✓ Steadfast API key বসানো আছে — অর্ডার পেজ থেকে এক ক্লিকে বুকিং হবে।"
                  : "কুরিয়ার API key বসানো হয়নি — নিচের কার্ডে নির্দেশনা আছে।"}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-semibold">ডেলিভারি চার্জ — ঢাকার ভিতরে (৳)</label>
                <input className={inputCls} type="number" min={0} value={shop.deliveryInside} onChange={(e) => setShop({ ...shop, deliveryInside: Number(e.target.value) })} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold">ডেলিভারি চার্জ — ঢাকার বাইরে (৳)</label>
                <input className={inputCls} type="number" min={0} value={shop.deliveryOutside} onChange={(e) => setShop({ ...shop, deliveryOutside: Number(e.target.value) })} />
              </div>
            </div>
            <button onClick={save} className={`${btnPrimary} w-full`}>সেভ করুন</button>
            {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            {saved && <p className="rounded-xl bg-green-50 px-3 py-2 text-sm text-green-800">✓ সেভ হয়েছে{demo ? " (demo — DATABASE_URL যুক্ত হলে স্থায়ী হবে)" : ""}</p>}
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <h2 className="font-bold">আমার প্যাকেজ</h2>
            <p className="mt-2 text-lg font-semibold">
              {settings.packageName}{settings.packagePrice ? ` — ${taka(settings.packagePrice)}/মাস` : ""}
              <span className="ml-2 text-sm font-normal text-gray-500">
                ({settings.subscriptionStatus === "active" ? "সক্রিয়" : settings.subscriptionStatus === "trial" ? "ফ্রি ট্রায়াল" : "বন্ধ"})
              </span>
            </p>
            <p className="text-sm text-gray-500">
              এই মাসে {settings.ordersThisMonth}{settings.orderLimit ? `/${settings.orderLimit}` : ""} অর্ডার ব্যবহার হয়েছে।
              {settings.subscriptionEnds ? ` মেয়াদ শেষ: ${settings.subscriptionEnds}` : ""}
            </p>
            <div className="mt-2 h-2.5 rounded-full bg-gray-100">
              <div className="h-2.5 rounded-full bg-emerald-500" style={{ width: `${usage}%` }} />
            </div>
            <div className="mt-4 space-y-2 border-t border-gray-100 pt-3">
              <p className="text-sm font-semibold">প্যাকেজ নবায়ন / চালু করুন</p>
              <p className="text-sm text-gray-500">bKash/Nagad-এ প্যাকেজের টাকা পাঠিয়ে TrxID এখানে জমা দিন — অ্যাডমিন যাচাই করে চালু করে দেবেন।</p>
              <select className={inputCls} value={pay.packageId} onChange={(e) => setPay({ ...pay, packageId: e.target.value })}>
                {packages.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} — {taka(p.price)}/মাস{p.orderLimit ? ` (${p.orderLimit} অর্ডার)` : " (আনলিমিটেড)"}</option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <select className={inputCls} value={pay.method} onChange={(e) => setPay({ ...pay, method: e.target.value })}>
                  <option>bKash</option>
                  <option>Nagad</option>
                </select>
                <input className={inputCls} placeholder="TrxID" value={pay.trxId} onChange={(e) => setPay({ ...pay, trxId: e.target.value })} />
              </div>
              <button onClick={submitPay} className={`${btnPrimary} w-full`}>পেমেন্ট জমা দিন</button>
              {payMsg && <p className="rounded-xl bg-gray-50 px-3 py-2 text-sm">{payMsg}</p>}
            </div>
          </Card>
          <Card>
            <h2 className="font-bold">কুরিয়ার ও Google login সংযোগ</h2>
            <div className="mt-2 space-y-3 text-sm">
              <p>
                <span className="font-semibold">Steadfast কুরিয়ার:</span>{" "}
                {courierConfigured ? (
                  <span className="text-emerald-700">✓ চালু আছে</span>
                ) : (
                  <span className="text-amber-700">API key বসানো হয়নি</span>
                )}
              </p>
              {!courierConfigured && (
                <p className="text-gray-500">
                  Steadfast merchant প্যানেল থেকে API key ও secret key নিয়ে Vercel-এর
                  Environment Variables-এ <code>STEADFAST_API_KEY</code> ও{" "}
                  <code>STEADFAST_SECRET_KEY</code> বসিয়ে redeploy করুন। Key এখানে
                  (ওয়েবসাইটে) কখনো লিখবেন না — শুধু Vercel env-এ থাকবে, কারো কাছে দেখা যাবে না।
                </p>
              )}
              <p>
                <span className="font-semibold">Google login:</span>{" "}
                {googleConfigured ? (
                  <span className="text-emerald-700">✓ চালু আছে</span>
                ) : (
                  <span className="text-amber-700">বসানো হয়নি</span>
                )}
              </p>
              {!googleConfigured && (
                <p className="text-gray-500">
                  Google Cloud Console থেকে OAuth client বানিয়ে Vercel env-এ{" "}
                  <code>GOOGLE_CLIENT_ID</code> ও <code>GOOGLE_CLIENT_SECRET</code> বসালে
                  login পেজে Google বাটন চালু হবে। ধাপে ধাপে নির্দেশনা README-তে আছে।
                </p>
              )}
            </div>
          </Card>
          <Card>
            <h2 className="font-bold">ডেলিভারি চার্জ</h2>
            <dl className="mt-2 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-gray-500">ঢাকার ভিতরে</dt><dd className="font-semibold">{taka(settings.deliveryInside)}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">ঢাকার বাইরে</dt><dd className="font-semibold">{taka(settings.deliveryOutside)}</dd></div>
            </dl>
          </Card>
        </div>
      </div>
    </div>
  );
}
