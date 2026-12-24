import Link from "next/link";
import { Card, btnPrimary } from "@/components/ui";
import { historyFromOrders, riskFromHistory } from "@/lib/mock-data";
import { getCurrentUser } from "@/lib/auth";
import { getOrders, getShopSettings } from "@/lib/data";
import OrderDetailClient from "./order-detail-client";
import { steadfastConfigured } from "@/lib/courier";

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  const [orders, settings] = await Promise.all([
    getOrders(user?.shopId ?? null),
    getShopSettings(user?.shopId ?? null),
  ]);
  const order = orders.find((o) => o.id === id);
  if (!order) {
    return (
      <Card className="py-10 text-center">
        <p className="text-gray-600">অর্ডার পাওয়া যায়নি।</p>
        <Link href="/orders" className={`${btnPrimary} mt-4`}>অর্ডার তালিকায় ফিরুন</Link>
      </Card>
    );
  }
  const history = historyFromOrders(orders, order.phone);
  return (
    <OrderDetailClient
      order={order}
      history={history}
      risk={riskFromHistory(history)}
      demo={user?.demo ?? true}
      defaultCourier={settings.courier}
      courierConfigured={steadfastConfigured()}
      shopName={user?.shopName ?? settings.name}
    />
  );
}
