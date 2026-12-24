"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Logo, btnPrimary, btnGhost, inputCls, Card } from "@/components/ui";

export default function Signup() {
  const router = useRouter();
  const [form, setForm] = useState({ shop: "", name: "", phone: "", email: "", password: "" });
  const [error, setError] = useState("");
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.shop.trim()) return setError("দোকান/পেজের নাম দিন");
    if (!/^01[3-9]\d{8}$/.test(form.phone)) return setError("সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (01 দিয়ে শুরু)");
    if (!form.email.includes("@")) return setError("সঠিক ইমেইল দিন");
    if (form.password.length < 6) return setError("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে");
    router.push("/dashboard"); // mock — backend এলে আসল অ্যাকাউন্ট তৈরি হবে
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
      <div className="mb-6 flex justify-center"><Logo /></div>
      <Card className="p-6">
        <h1 className="text-xl font-bold">১৪ দিন ফ্রি ট্রায়াল শুরু করুন</h1>
        <p className="mt-1 text-sm text-gray-500">কার্ড লাগবে না। ট্রায়াল শেষে bKash/Nagad-এ পেমেন্ট করলেই চলবে।</p>
        <button onClick={() => router.push("/dashboard")} className={`${btnGhost} mt-5 w-full`}>
          <span className="mr-2 font-bold text-red-500">G</span> Google দিয়ে শুরু করুন
        </button>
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
          <button className={`${btnPrimary} w-full py-3`}>অ্যাকাউন্ট তৈরি করুন</button>
        </form>
        <p className="mt-4 text-center text-sm text-gray-600">
          অ্যাকাউন্ট আছে? <Link href="/login" className="font-semibold text-emerald-700">লগইন করুন</Link>
        </p>
      </Card>
    </div>
  );
}
