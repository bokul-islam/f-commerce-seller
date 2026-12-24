import { getCurrentUser } from "@/lib/auth";
import { getOrders } from "@/lib/data";
import { cod, profit, statusLabel } from "@/lib/mock-data";

export const dynamic = "force-dynamic";

const esc = (v: string | number) => `"${String(v).replaceAll('"', '""')}"`;

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return new Response("Login required", { status: 401 });
  const orders = await getOrders(user.shopId);
  const header = [
    "Order ID", "Date", "Customer", "Phone", "District", "Product",
    "Price", "Cost", "Delivery Charge", "Advance", "COD", "Profit",
    "Status", "Courier", "Tracking", "Return Reason",
  ];
  const lines = orders.map((o) =>
    [
      o.id, o.createdAt ?? o.date, o.customer, o.phone, o.district, o.product,
      o.price, o.cost, o.deliveryCharge, o.advancePaid ?? 0, cod(o), profit(o),
      statusLabel[o.status], o.courier ?? "", o.tracking ?? "", o.returnReason ?? "",
    ].map(esc).join(",")
  );
  const csv = "﻿" + [header.map(esc).join(","), ...lines].join("\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="sellerops-orders.csv"',
    },
  });
}
