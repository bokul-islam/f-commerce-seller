"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, PageHeader, btnPrimary, btnGhost, inputCls } from "@/components/ui";
import { taka, type Product } from "@/lib/mock-data";
import { createProductAction, deleteProductAction, updateProductAction } from "@/lib/actions";

export default function ProductsClient({ products: initial, demo }: { products: Product[]; demo: boolean }) {
  const router = useRouter();
  const [list, setList] = useState(initial);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState({ name: "", price: "", cost: "", stock: "" });
  const [error, setError] = useState("");

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      name: form.name, price: Number(form.price),
      cost: Number(form.cost) || 0, stock: Number(form.stock) || 0,
    };
    const res = editing
      ? await updateProductAction({ id: editing.id, ...payload })
      : await createProductAction(payload);
    if (!res.ok) return setError(res.error ?? "সেভ হয়নি");
    setError("");
    if (demo) {
      if (editing) {
        setList(list.map((p) => (p.id === editing.id ? { ...p, ...payload } : p)));
      } else {
        setList([{ id: `P-${Date.now()}`, ...payload }, ...list]);
      }
    } else {
      router.refresh();
    }
    setEditing(null);
    setForm({ name: "", price: "", cost: "", stock: "" });
  }

  async function remove(p: Product) {
    if (!confirm(`"${p.name}" মুছে ফেলবেন?`)) return;
    const res = await deleteProductAction(p.id);
    if (!res.ok) return setError(res.error ?? "মোছা যায়নি");
    if (demo) setList(list.filter((x) => x.id !== p.id));
    else router.refresh();
  }

  function startEdit(p: Product) {
    setEditing(p);
    setForm({ name: p.name, price: String(p.price), cost: String(p.cost), stock: String(p.stock) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div>
      <PageHeader title="পণ্য" />
      <Card>
        <h2 className="font-bold">{editing ? "পণ্য সম্পাদনা করুন" : "নতুন পণ্য যোগ করুন"}</h2>
        <form onSubmit={add} className="mt-3 grid gap-3 sm:grid-cols-5">
          <input className={`${inputCls} sm:col-span-2`} placeholder="পণ্যের নাম" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className={inputCls} type="number" min={0} placeholder="বিক্রির দাম (৳)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          <input className={inputCls} type="number" min={0} placeholder="কেনা দাম (৳)" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} />
          <input className={inputCls} type="number" min={0} placeholder="স্টক" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
          <button className={`${btnPrimary} sm:col-span-5`}>{editing ? "পরিবর্তন সেভ করুন" : "পণ্য যোগ করুন"}</button>
          {editing && (
            <button type="button" onClick={() => { setEditing(null); setForm({ name: "", price: "", cost: "", stock: "" }); }} className={`${btnGhost} sm:col-span-5`}>
              বাতিল করুন
            </button>
          )}
        </form>
        {error && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      </Card>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {list.map((p) => (
          <Card key={p.id}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-bold">{p.name}</p>
                <p className="text-sm text-gray-500">কেনা {taka(p.cost)} · লাভ {taka(p.price - p.cost)}</p>
              </div>
              <p className="text-lg font-bold text-emerald-700">{taka(p.price)}</p>
            </div>
            <p className={`mt-2 text-sm font-medium ${p.stock <= 10 ? "text-red-600" : "text-gray-600"}`}>
              স্টক: {p.stock}টি{p.stock <= 10 ? " — শেষ হতে চলেছে, রি-অর্ডার করুন" : ""}
            </p>
            <div className="mt-3 flex gap-2">
              <button onClick={() => startEdit(p)} className="rounded-xl border border-gray-300 px-3.5 py-1.5 text-sm font-semibold">সম্পাদনা</button>
              <button onClick={() => remove(p)} className="rounded-xl border border-red-200 px-3.5 py-1.5 text-sm font-semibold text-red-700">মুছুন</button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
