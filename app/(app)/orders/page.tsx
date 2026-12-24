import { getCurrentUser } from "@/lib/auth";
import { getOrders } from "@/lib/data";
import OrdersClient from "./orders-client";

export default async function Orders() {
  const user = await getCurrentUser();
  const orders = await getOrders(user?.shopId ?? null);
  return <OrdersClient orders={orders} />;
}
