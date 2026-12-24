"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Logo, btnPrimary, btnGhost, inputCls, Card } from "@/components/ui";
import { loginAction } from "@/lib/actions";

const googleErrors: Record<string, string> = {
  "google-not-configured": "Google login এখনো বসানো হয়নি — ইমেইল দিয়ে লগইন করুন",
  "google-state": "Google login যাচাই ব্যর্থ হয়েছে — আবার চেষ্টা করুন",
  "google-exchange": "Google থেকে উত্তর পাওয়া যায়নি — আবার চেষ্টা করুন",
  "google-verify": "Google অ্যাকাউন্ট যাচাই হয়নি — আবার চেষ্টা করুন",
};

export default function LoginForm({ googleEnabled, googleError }: { googleEnabled: boolean; googleError?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(googleError ? googleErrors[googleError] ?? "" : "");

  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await loginAction({ email, password });
    setBusy(false);
    if (!res.ok) return setError(res.error ?? "লগইন হয়নি");
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
      <div className="mb-6 flex justify-center"><Logo /></div>
      <Card className="p-6">
        <h1 className="text-xl font-bold">আবার স্বাগতম</h1>
        <p className="mt-1 text-sm text-gray-500">আপনার দোকানের ড্যাশবোর্ডে ঢুকুন</p>
        {googleEnabled ? (
          <a href="/api/auth/google" className={`${btnGhost} mt-5 flex w-full items-center justify-center`}>
            <span className="mr-2 font-bold text-red-500">G</span> Google দিয়ে লগইন
          </a>
        ) : (
          <button disabled className={`${btnGhost} mt-5 w-full cursor-not-allowed opacity-60`}>
            <span className="mr-2 font-bold text-red-500">G</span> Google দিয়ে লগইন (শীঘ্রই আসছে)
          </button>
        )}
        <div className="my-4 flex items-center gap-3 text-sm text-gray-400">
          <hr className="flex-1" /> অথবা ইমেইল দিয়ে <hr className="flex-1" />
        </div>
        <form onSubmit={submit} className="space-y-3">
          <input className={inputCls} type="email" placeholder="ইমেইল" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className={inputCls} type="password" placeholder="পাসওয়ার্ড" value={password} onChange={(e) => setPassword(e.target.value)} />
          {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <button disabled={busy} className={`${btnPrimary} w-full py-3`}>{busy ? "অপেক্ষা করুন…" : "লগইন করুন"}</button>
        </form>
        <p className="mt-4 text-center text-sm text-gray-600">
          অ্যাকাউন্ট নেই? <Link href="/signup" className="font-semibold text-emerald-700">ফ্রি ট্রায়াল শুরু করুন</Link>
        </p>
      </Card>
    </div>
  );
}
