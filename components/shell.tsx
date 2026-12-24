"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { logoutAction } from "@/lib/actions";
import { Logo } from "./ui";

const nav = [
  { href: "/dashboard", label: "ড্যাশবোর্ড", icon: "▦" },
  { href: "/orders", label: "অর্ডার", icon: "🧾" },
  { href: "/fraud-check", label: "ঝুঁকি যাচাই", icon: "🛡" },
  { href: "/customers", label: "কাস্টমার", icon: "👥" },
  { href: "/products", label: "পণ্য", icon: "📦" },
  { href: "/reports", label: "রিপোর্ট", icon: "📊" },
  { href: "/settings", label: "সেটিংস", icon: "⚙" },
  { href: "/admin", label: "অ্যাডমিন", icon: "🔑" },
];

export default function Shell({ children, shopName, isAdmin, demo, packageLabel, packageSub, usagePercent }: {
  children: React.ReactNode;
  shopName: string;
  isAdmin: boolean;
  demo: boolean;
  packageLabel: string;
  packageSub: string;
  usagePercent: number;
}) {
  const path = usePathname();
  const router = useRouter();
  const visibleNav = isAdmin ? nav : nav.filter((n) => n.href !== "/admin");
  async function logout() {
    await logoutAction();
    router.push("/login");
    router.refresh();
  }
  const isActive = (href: string) => path === href || path.startsWith(href + "/");

  return (
    <div className="min-h-screen lg:flex">
      {/* ডেস্কটপ সাইডবার */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-gray-200 bg-white p-4 lg:flex">
        <Logo />
        <p className="mt-1 text-xs text-gray-500">{shopName}{demo ? " (demo ডেটা)" : ""}</p>
        <nav className="mt-6 flex flex-col gap-1">
          {visibleNav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`rounded-xl px-3.5 py-2.5 font-medium transition ${
                isActive(n.href)
                  ? "bg-emerald-50 text-emerald-800"
                  : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              <span className="mr-2">{n.icon}</span>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto rounded-2xl bg-emerald-600 p-4 text-white">
          <p className="text-sm font-semibold">{packageLabel}</p>
          <p className="text-xs opacity-90">{packageSub}</p>
          <div className="mt-2 h-2 rounded-full bg-white/30">
            <div className="h-2 rounded-full bg-white" style={{ width: `${usagePercent}%` }} />
          </div>
        </div>
        <button onClick={logout} className="mt-3 rounded-xl border border-gray-300 px-3.5 py-2.5 text-left font-medium text-gray-700 hover:bg-gray-50">
          🚪 লগআউট
        </button>
      </aside>

      <div className="min-w-0 flex-1">
        {/* মোবাইল টপবার */}
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 lg:hidden">
          <Logo />
          <span className="text-sm text-gray-500">{shopName}</span>
        </header>

        <main className="mx-auto max-w-5xl px-4 py-5 pb-24 lg:pb-8">{children}</main>

        {/* মোবাইল নিচের নেভিগেশন */}
        <nav className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-5 border-t border-gray-200 bg-white lg:hidden">
          {visibleNav.slice(0, 5).map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${
                isActive(n.href) ? "text-emerald-700" : "text-gray-500"
              }`}
            >
              <span className="text-lg leading-none">{n.icon}</span>
              {n.label}
            </Link>
          ))}
        </nav>
        {/* মোবাইলে বাকি পেজের লিংক */}
        <div className="mx-auto flex max-w-5xl flex-wrap gap-2 px-4 pb-24 lg:hidden">
          <button onClick={logout} className="rounded-full border border-gray-300 bg-white px-3 py-1.5 text-sm">
            🚪 লগআউট
          </button>
          {visibleNav.slice(5).map((n) => (
            <Link key={n.href} href={n.href} className="rounded-full border border-gray-300 bg-white px-3 py-1.5 text-sm">
              {n.icon} {n.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
