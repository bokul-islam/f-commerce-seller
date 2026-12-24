"use client";

import { useState } from "react";
import { Card, PageHeader, RiskBadge, btnPrimary, inputCls } from "@/components/ui";
import type { CustomerHistory, Risk } from "@/lib/mock-data";
import { checkPhoneAction } from "@/lib/actions";

interface CheckResult {
  history: CustomerHistory;
  risk: { risk: Risk; label: string; color: string };
}

export default function FraudCheck() {
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState<CheckResult | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function check(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await checkPhoneAction(phone);
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      setResult(null);
      return;
    }
    setError("");
    setResult({ history: res.history, risk: res.risk });
  }

  const history = result?.history ?? null;
  const risk = result?.risk ?? null;

  return (
    <div>
      <PageHeader title="ঝুঁকি যাচাই" />
      <p className="-mt-2 mb-4 text-sm text-gray-500">
        পার্সেল পাঠানোর আগে কাস্টমারের নম্বর দিয়ে আপনার দোকানের আগের ইতিহাস দেখুন।
        চেষ্টা করে দেখুন: <button className="font-semibold text-emerald-700 underline" onClick={() => setPhone("01366778899")}>01366778899</button> (ঝুঁকি বেশি) বা{" "}
        <button className="font-semibold text-emerald-700 underline" onClick={() => setPhone("01712345678")}>01712345678</button> (বিশ্বস্ত)।
      </p>
      <form onSubmit={check} className="flex gap-2">
        <input className={inputCls} inputMode="numeric" placeholder="কাস্টমারের মোবাইল নম্বর" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <button disabled={busy} className={`${btnPrimary} shrink-0 px-6`}>{busy ? "…" : "যাচাই করুন"}</button>
      </form>
      {error && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {history && risk && (
        <Card className="mt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-lg font-bold">{history.name}</p>
              <p className="text-sm text-gray-500">{history.phone}</p>
            </div>
            <RiskBadge label={risk.label} color={risk.color} />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
            {[
              { label: "মোট অর্ডার", value: history.total, cls: "text-blue-700" },
              { label: "ডেলিভারি হয়েছে", value: history.delivered, cls: "text-emerald-700" },
              { label: "রিটার্ন", value: history.returned, cls: "text-red-600" },
              { label: "বাতিল", value: history.cancelled, cls: "text-gray-500" },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl bg-gray-50 py-4">
                <p className={`text-2xl font-bold ${s.cls}`}>{s.value}</p>
                <p className="text-xs text-gray-500">{s.label}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 rounded-xl bg-gray-50 px-3.5 py-3 text-sm">
            {risk.risk === "high" && "⚠️ পরামর্শ: ডেলিভারি চার্জ অগ্রিম bKash-এ নিয়ে তারপর পাঠান, নাহলে রিটার্নের লস আপনার।"}
            {risk.risk === "medium" && "পরামর্শ: কল করে ঠিকানা আর অর্ডার নিশ্চিত করে পাঠান।"}
            {risk.risk === "low" && "✓ এই কাস্টমার আগে সফলভাবে অর্ডার নিয়েছেন। নিশ্চিন্তে পাঠাতে পারেন।"}
            {risk.risk === "new-customer" && "নতুন কাস্টমার — কল করে অর্ডার কনফার্ম করে পাঠান। সন্দেহ হলে ডেলিভারি চার্জ অগ্রিম নিন।"}
          </p>
          <p className="mt-2 text-xs text-gray-400">শুধু আপনার দোকানের অর্ডার ইতিহাস থেকে দেখাচ্ছে। অন্য দোকানের ডেটা ব্যবহারের আগে আইনি যাচাই দরকার।</p>
        </Card>
      )}
    </div>
  );
}
