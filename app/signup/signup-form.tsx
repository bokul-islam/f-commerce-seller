"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Logo, btnPrimary, btnGhost, inputCls, Card } from "@/components/ui";
import { signupAction } from "@/lib/actions";

export default function SignupForm({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter();
  const [form, setForm] = useState({ shop: "", name: "", phone: "", email: "", password: "" });
  const [error, setError] = useState("");
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value });

  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await signupAction(form);
    setBusy(false);
    if (!res.ok) return setError(res.error ?? "অ্যাকাউন্ট তৈরি হয়নি");
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
      <div className="mb-6 flex justify-center"><Logo /></div>
      <Card className="p-6">
        <h1 className="text-xl font-bold">১৪ দিন ফ্রি ট্রায়াল শুরু করুন</h1>
        <p className="mt-1 text-sm text-gray-500">কার্ড লাগবে না। ট্রায়াল শেষে bKash/Nagad-এ পেমেন্ট করলেই চলবে।</p>
        {googleEnabled ? (
          <a href="/api/auth/google" className={`${btnGhost} mt-5 flex w-full items-center justify-center`}>
            <span className="mr-2 font-bold text-red-500">G</span> Google দিয়ে শুরু করুন
          </a>
        ) : (
          <button disabled className={`${btnGhost} mt-5 w-full cursor-not-allowed opacity-60`}>
            <span className="mr-2 font-bold text-red-500">G</span> Google দিয়ে শুরু করুন (শীঘ্রই আসছে)
          </button>
        )}
        <div className="my-4 flex items-center gap-3 text-sm text-gray-400">
          <hr className="flex-1" /> অথবা ফর্ম পূরণ করুন <hr className="flex-1" />
        </div>
        <form onSubmit={submit} className="space-y-3">
          <input className={inputCls} placeholder="দোকান / ফেসবুক পেজের নাম" value={form.shop} onChange={set("shop")} />
          <input className={inputCls} placeholder="আপনার নাম" value={form.name} onChange={set("name")} />
          <input className={inputCls} inputMode="numeric" placeholder="মোবাইল নম্বর (01XXXXXXXXX)" value={form.phone} onChange={set("phone")} />
          <input className={inputCls} type="email" placeholder="ইমেইল" value={form.email} onChange={set("email")} />
          <input className={inputCls} type="password" placeholder="পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)" value={form.password} onChange={set("password")} />
          {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <button disabled={busy} className={`${btnPrimary} w-full py-3`}>{busy ? "অপেক্ষা করুন…" : "অ্যাকাউন্ট তৈরি করুন"}</button>
        </form>
        <p className="mt-4 text-center text-sm text-gray-600">
          অ্যাকাউন্ট আছে? <Link href="/login" className="font-semibold text-emerald-700">লগইন করুন</Link>
        </p>
      </Card>
    </div>
  );
}
