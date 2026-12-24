"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Logo, btnPrimary, btnGhost, inputCls, Card } from "@/components/ui";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes("@")) return setError("সঠিক ইমেইল দিন");
    if (password.length < 6) return setError("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে");
    router.push("/dashboard"); // mock — backend এলে আসল লগইন হবে
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
      <div className="mb-6 flex justify-center"><Logo /></div>
      <Card className="p-6">
        <h1 className="text-xl font-bold">আবার স্বাগতম</h1>
        <p className="mt-1 text-sm text-gray-500">আপনার দোকানের ড্যাশবোর্ডে ঢুকুন</p>
        <button onClick={() => router.push("/dashboard")} className={`${btnGhost} mt-5 w-full`}>
          <span className="mr-2 font-bold text-red-500">G</span> Google দিয়ে লগইন করুন
        </button>
        <div className="my-4 flex items-center gap-3 text-sm text-gray-400">
          <hr className="flex-1" /> অথবা ইমেইল দিয়ে <hr className="flex-1" />
        </div>
        <form onSubmit={submit} className="space-y-3">
          <input className={inputCls} type="email" placeholder="ইমেইল" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className={inputCls} type="password" placeholder="পাসওয়ার্ড" value={password} onChange={(e) => setPassword(e.target.value)} />
          {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <button className={`${btnPrimary} w-full py-3`}>লগইন করুন</button>
        </form>
        <p className="mt-4 text-center text-sm text-gray-600">
          অ্যাকাউন্ট নেই? <Link href="/signup" className="font-semibold text-emerald-700">ফ্রি ট্রায়াল শুরু করুন</Link>
        </p>
      </Card>
    </div>
  );
}
