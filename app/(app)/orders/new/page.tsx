"use client";

import { useMemo, useState } from "react";
import { Card, PageHeader, RiskBadge, btnPrimary, inputCls } from "@/components/ui";
import { districts, products, riskFor, historyFor, taka } from "@/lib/mock-data";

export default function NewOrder() {
  const [form, setForm] = useState({
    customer: "", phone: "", address: "", district: "ঢাকা",
    productId: products[0].id, price: products[0].price,
    deliveryCharge: 60, advance: 0,
  });
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const set = (k: string, v: string | number) => setForm((f) => ({ ...f, [k]: v }));
  const codAmount = form.price + form.deliveryCharge - form.advance;
  const risk = useMemo(
    () => (/^01[3-9]\d{8}$/.test(form.phone) ? riskFor(form.phone) : null),
    [form.phone]
  );
  const history = useMemo(
    () => (/^01[3-9]\d{8}$/.test(form.phone) ? historyFor(form.phone) : null),
    [form.phone]
  );

  function pickProduct(id: string) {
    const p = products.find((x) => x.id === id)!;
    setForm((f) => ({ ...f, productId: id, price: p.price }));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.customer.trim()) return setError("কাস্টমারের নাম দিন");
    if (!/^01[3-9]\d{8}$/.test(form.phone)) return setError("সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (01 দিয়ে শুরু)");
    if (!form.address.trim()) return setError("ঠিকানা দিন");
    if (form.price <= 0) return setError("পণ্যের দাম দিন");
    setError("");
    setDone(true); // mock — backend এলে অর্ডার সেভ হবে
  }

  if (done) {
    return (
      <div>
        <PageHeader title="নতুন অর্ডার" />
        <Card className="py-10 text-center">
          <p className="text-4xl">✅</p>
          <h2 className="mt-2 text-xl font-bold">অর্ডার তৈরি হয়েছে (mock)</h2>
          <p className="mt-1 text-gray-600">
            {form.customer} · COD {taka(codAmount)} · স্ট্যাটাস: নতুন — কল লিস্টে যোগ হয়েছে।
          </p>
          <button onClick={() => setDone(false)} className={`${btnPrimary} mt-5`}>আরেকটা অর্ডার নিন</button>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="নতুন অর্ডার" />
      <p className="-mt-2 mb-4 text-sm text-gray-500">লক্ষ্য: ৩০ সেকেন্ডে এন্ট্রি। পণ্য বাছলেই দাম বসে যাবে, COD নিজে হিসাব হবে।</p>
      <form onSubmit={submit} className="grid gap-4 lg:grid-cols-3">
        <Card className="space-y-3 lg:col-span-2">
          <div>
            <label className="mb-1 block text-sm font-semibold">কাস্টমারের নাম</label>
            <input className={inputCls} value={form.customer} onChange={(e) => set("customer", e.target.value)} placeholder="যেমন: রাহাত হোসেন" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold">মোবাইল নম্বর</label>
            <input className={inputCls} inputMode="numeric" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="01XXXXXXXXX" />
            {risk && history && (
              <p className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                <RiskBadge label={risk.label} color={risk.color} />
                <span className="text-gray-600">
                  {history.total > 0
                    ? `আগের অর্ডার ${history.total}টি · ডেলিভারি ${history.delivered} · রিটার্ন ${history.returned}`
                    : "আগে কোনো অর্ডার নেই"}
                </span>
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold">ঠিকানা</label>
            <input className={inputCls} value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="বাসা, রোড, এলাকা" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-semibold">জেলা</label>
              <select
                className={inputCls}
                value={form.district}
                onChange={(e) => {
                  set("district", e.target.value);
                  set("deliveryCharge", e.target.value === "ঢাকা" ? 60 : 120);
                }}
              >
                {districts.map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold">পণ্য</label>
              <select className={inputCls} value={form.productId} onChange={(e) => pickProduct(e.target.value)}>
                {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-sm font-semibold">দাম (৳)</label>
              <input className={inputCls} type="number" min={0} value={form.price} onChange={(e) => set("price", Number(e.target.value))} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold">ডেলিভারি চার্জ (৳)</label>
              <input className={inputCls} type="number" min={0} value={form.deliveryCharge} onChange={(e) => set("deliveryCharge", Number(e.target.value))} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold">অগ্রিম পেয়েছি (৳)</label>
              <input className={inputCls} type="number" min={0} value={form.advance} onChange={(e) => set("advance", Number(e.target.value))} />
            </div>
          </div>
          {risk?.risk === "high" && form.advance < form.deliveryCharge && (
            <p className="rounded-xl bg-red-50 px-3 py-2.5 text-sm font-medium text-red-800">
              ⚠️ এই কাস্টমারের ঝুঁকি বেশি। পাঠানোর আগে ডেলিভারি চার্জ ({taka(form.deliveryCharge)}) অগ্রিম bKash-এ নেওয়ার পরামর্শ দিচ্ছি।
            </p>
          )}
          {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        </Card>

        <Card className="h-fit">
          <h2 className="font-bold">হিসাব</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-gray-500">পণ্যের দাম</dt><dd>{taka(form.price)}</dd></div>
            <div className="flex justify-between"><dt className="text-gray-500">ডেলিভারি চার্জ</dt><dd>{taka(form.deliveryCharge)}</dd></div>
            <div className="flex justify-between"><dt className="text-gray-500">অগ্রিম বাদ</dt><dd>-{taka(form.advance)}</dd></div>
            <div className="flex justify-between border-t border-gray-200 pt-2 text-base font-bold">
              <dt>COD নিতে হবে</dt><dd className="text-emerald-700">{taka(codAmount)}</dd>
            </div>
          </dl>
          <button className={`${btnPrimary} mt-5 w-full py-3 text-lg`}>অর্ডার সেভ করুন</button>
        </Card>
      </form>
    </div>
  );
}
