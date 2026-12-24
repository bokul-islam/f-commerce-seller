"use client";

import { useState } from "react";
import { Card, PageHeader, btnPrimary, inputCls } from "@/components/ui";

export default function Settings() {
  const [saved, setSaved] = useState(false);
  const [shop, setShop] = useState({ name: "ঢাকা ফ্যাশন হাউস", phone: "01711112222", bkash: "01711112222", courier: "Steadfast" });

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
              <p className="mt-1 text-xs text-gray-400">কুরিয়ার API key backend পর্যায়ে যুক্ত হবে।</p>
            </div>
            <button onClick={() => setSaved(true)} className={`${btnPrimary} w-full`}>সেভ করুন</button>
            {saved && <p className="rounded-xl bg-green-50 px-3 py-2 text-sm text-green-800">✓ সেভ হয়েছে (mock — backend এলে স্থায়ী হবে)</p>}
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <h2 className="font-bold">আমার প্যাকেজ</h2>
            <p className="mt-2 text-lg font-semibold">Growth — ৳999/মাস</p>
            <p className="text-sm text-gray-500">এই মাসে ৪১২/১,০০০ অর্ডার ব্যবহার হয়েছে। মেয়াদ শেষ: ২২ জানুয়ারি ২০২৭</p>
            <div className="mt-2 h-2.5 rounded-full bg-gray-100">
              <div className="h-2.5 w-[41%] rounded-full bg-emerald-500" />
            </div>
            <p className="mt-3 rounded-xl bg-gray-50 px-3.5 py-3 text-sm">
              নবায়ন করতে bKash/Nagad-এ ৳999 পাঠিয়ে TrxID জানান — অ্যাডমিন যাচাই করে চালু করে দেবেন।
            </p>
          </Card>
          <Card>
            <h2 className="font-bold">ডেলিভারি চার্জ</h2>
            <dl className="mt-2 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-gray-500">ঢাকার ভিতরে</dt><dd className="font-semibold">৳60</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">ঢাকার বাইরে</dt><dd className="font-semibold">৳120</dd></div>
            </dl>
          </Card>
        </div>
      </div>
    </div>
  );
}
