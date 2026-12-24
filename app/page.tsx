import Link from "next/link";
import { Logo, btnPrimary, btnGhost } from "@/components/ui";

const features = [
  { icon: "🛡", title: "পাঠানোর আগেই ঝুঁকি যাচাই", text: "কাস্টমারের নম্বর দিলেই আগের অর্ডার, ডেলিভারি আর রিটার্নের ইতিহাস — ভুয়া অর্ডারে কুরিয়ার খরচ নষ্ট হওয়ার আগেই সিদ্ধান্ত নিন।" },
  { icon: "📞", title: "আজকের কল লিস্ট", text: "কোন অর্ডারগুলো এখনো কনফার্ম হয়নি, সকালে উঠেই এক নজরে। কল করুন, কনফার্ম করুন, তারপর পাঠান।" },
  { icon: "🚚", title: "এক ক্লিকে কুরিয়ার বুকিং", text: "Steadfast, Pathao, RedX — অর্ডার পেজ থেকেই বুকিং, স্ট্যাটাস নিজে নিজে আপডেট। আলাদা প্যানেলে কপি-পেস্ট নয়।" },
  { icon: "💰", title: "COD আর লাভের হিসাব", text: "কত টাকা কুরিয়ারের কাছে আটকে আছে, কোন অর্ডারে কত লাভ — খাতা-এক্সেলের গণ্ডগোল ছাড়াই।" },
  { icon: "↩", title: "রিটার্ন কেন হচ্ছে, জানুন", text: "ফোন ধরে না, ঠিকানা ভুল, নিতে চায় না — কোন কারণে লস হচ্ছে রিপোর্টে দেখুন, সেই অনুযায়ী ব্যবস্থা নিন।" },
  { icon: "📱", title: "পুরো বাংলা, মোবাইল-প্রথম", text: "ইংরেজি মেনু বুঝতে হবে না। ফোন থেকেই ৩০ সেকেন্ডে অর্ডার এন্ট্রি, বড় বাটন, কম ক্লিক।" },
];

const plans = [
  { name: "Starter", price: 499, limit: "মাসে ৩০০ অর্ডার", perks: ["ঝুঁকি যাচাই", "কুরিয়ার বুকিং", "COD হিসাব"] },
  { name: "Growth", price: 999, limit: "মাসে ১,০০০ অর্ডার", perks: ["Starter-এর সবকিছু", "কল লিস্ট ও কনফার্মেশন", "রিটার্ন রিপোর্ট", "অগ্রাধিকার সাপোর্ট"], popular: true },
  { name: "Pro", price: 1999, limit: "আনলিমিটেড অর্ডার", perks: ["Growth-এর সবকিছু", "একাধিক স্টাফ অ্যাকাউন্ট", "লাভ বিশ্লেষণ"] },
];

export default function Landing() {
  return (
    <div className="bg-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Logo />
        <div className="flex gap-2">
          <Link href="/login" className={btnGhost}>লগইন</Link>
          <Link href="/signup" className={btnPrimary}>ফ্রি ট্রায়াল শুরু করুন</Link>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-12 text-center sm:py-16">
        <p className="mx-auto w-fit rounded-full bg-red-50 px-3 py-1 text-sm font-semibold text-red-700">
          প্রতি ৮টা পার্সেলের ১টা ফেরত আসে — কুরিয়ার খরচ যায় আপনার পকেট থেকে
        </p>
        <h1 className="mx-auto mt-4 max-w-3xl text-3xl font-bold leading-tight sm:text-5xl">
          ভুয়া অর্ডার আর রিটার্নের লস কমান, ফেসবুক পেজের ব্যবসা চালান এক জায়গা থেকে
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-600">
          অর্ডার যাচাই, কনফার্মেশন কল লিস্ট, এক ক্লিকে কুরিয়ার বুকিং আর COD হিসাব —
          পুরো বাংলায়, আপনার ফোন থেকেই। ক্রেডিটের হিসাব নেই, মাসে নির্দিষ্ট দাম।
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/signup" className={`${btnPrimary} px-6 py-3 text-lg`}>১৪ দিন ফ্রি চালিয়ে দেখুন</Link>
          <Link href="/dashboard" className={`${btnGhost} px-6 py-3 text-lg`}>ডেমো ড্যাশবোর্ড দেখুন</Link>
        </div>
        <p className="mt-3 text-sm text-gray-500">কার্ড লাগবে না · bKash/Nagad-এ পেমেন্ট · যেকোনো সময় বাতিল</p>
      </section>

      <section className="bg-gray-50 py-12">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-2xl font-bold sm:text-3xl">সেলারদের আসল সমস্যার সমাধান</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <p className="text-3xl">{f.icon}</p>
                <h3 className="mt-2 text-lg font-bold">{f.title}</h3>
                <p className="mt-1 text-gray-600">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-center text-2xl font-bold sm:text-3xl">সহজ দাম, ক্রেডিটের ঝামেলা নেই</h2>
        <p className="mt-2 text-center text-gray-600">অন্য টুলে AI ক্রেডিট শেষ হলেই কাজ বন্ধ। এখানে মাসে নির্দিষ্ট টাকা, অর্ডার যতই হোক প্যাকেজ অনুযায়ী।</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {plans.map((p) => (
            <div key={p.name} className={`rounded-2xl border p-6 ${p.popular ? "border-emerald-600 ring-2 ring-emerald-100" : "border-gray-200"}`}>
              {p.popular && <p className="mb-2 w-fit rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white">সবচেয়ে জনপ্রিয়</p>}
              <h3 className="text-lg font-bold">{p.name}</h3>
              <p className="mt-1 text-3xl font-bold">৳{p.price.toLocaleString("en-IN")}<span className="text-base font-normal text-gray-500">/মাস</span></p>
              <p className="text-sm text-gray-500">{p.limit}</p>
              <ul className="mt-4 space-y-2">
                {p.perks.map((perk) => (
                  <li key={perk} className="flex gap-2"><span className="text-emerald-600">✓</span>{perk}</li>
                ))}
              </ul>
              <Link href="/signup" className={`${p.popular ? btnPrimary : btnGhost} mt-6 w-full`}>ফ্রি ট্রায়াল শুরু করুন</Link>
            </div>
          ))}
        </div>
        <p className="mt-4 text-center text-sm text-gray-500">বার্ষিক প্যাকেজে ১০ মাসের দামে ১২ মাস।</p>
      </section>

      <footer className="border-t border-gray-200 py-6 text-center text-sm text-gray-500">
        SellerOps — বাংলাদেশের ফেসবুক সেলারদের জন্য, বাংলায়। সাপোর্ট: WhatsApp, সকাল ৯টা–রাত ১১টা।
      </footer>
    </div>
  );
}
