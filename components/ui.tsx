import Link from "next/link";
import { statusColor, statusLabel, type OrderStatus } from "@/lib/mock-data";

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusColor[status]}`}>
      {statusLabel[status]}
    </span>
  );
}

export function RiskBadge({ label, color }: { label: string; color: string }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${color}`}>
      {label}
    </span>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-gray-200 bg-white p-4 shadow-sm ${className}`}>
      {children}
    </div>
  );
}

export function StatCard({ title, value, sub, accent }: { title: string; value: string; sub?: string; accent: string }) {
  return (
    <Card>
      <p className="text-sm text-gray-500">{title}</p>
      <p className={`mt-1 text-2xl font-bold ${accent}`}>{value}</p>
      {sub && <p className="mt-0.5 text-xs text-gray-500">{sub}</p>}
    </Card>
  );
}

export function PageHeader({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h1 className="text-xl font-bold sm:text-2xl">{title}</h1>
      {action}
    </div>
  );
}

export const btnPrimary =
  "inline-flex items-center justify-center rounded-xl bg-emerald-600 px-4 py-2.5 font-semibold text-white hover:bg-emerald-700 active:scale-[0.98] transition";
export const btnGhost =
  "inline-flex items-center justify-center rounded-xl border border-gray-300 bg-white px-4 py-2.5 font-semibold text-gray-800 hover:bg-gray-50 active:scale-[0.98] transition";
export const inputCls =
  "w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-base outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 font-bold text-lg">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">S</span>
      SellerOps
    </Link>
  );
}
