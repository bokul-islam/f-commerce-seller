"use client";

import { useState } from "react";
import { Card, PageHeader, btnPrimary, inputCls } from "@/components/ui";
import { products as initial, taka } from "@/lib/mock-data";

export default function Products() {
  const [list, setList] = useState(initial);
  const [form, setForm] = useState({ name: "", price: "", cost: "", stock: "" });
  const [error, setError] = useState("");

  function add(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || Number(form.price) <= 0) {
      setError("পণ্যের নাম আর দাম দিন");
      return;
    }
    setError("");
    setList([
      { id: `P-${String(list.length + 1).padStart(2, "0")}`, name: form.name, price: Number(form.price), cost: Number(form.cost) || 0, stock: Number(form.stock) || 0 },
      ...list,
    ]);
    setForm({ name: "", price: "", cost: "", stock: "" });
  }

  return (
    <div>
      <PageHeader title="পণ্য" />
      <Card>
        <h2 className="font-bold">নতুন পণ্য যোগ করুন</h2>
        <form onSubmit={add} className="mt-3 grid gap-3 sm:grid-cols-5">
          <input className={`${inputCls} sm:col-span-2`} placeholder="পণ্যের নাম" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className={inputCls} type="number" min={0} placeholder="বিক্রির দাম (৳)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          <input className={inputCls} type="number" min={0} placeholder="কেনা দাম (৳)" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} />
          <input className={inputCls} type="number" min={0} placeholder="স্টক" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
          <button className={`${btnPrimary} sm:col-span-5`}>পণ্য যোগ করুন</button>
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
          </Card>
        ))}
      </div>
    </div>
  );
}
