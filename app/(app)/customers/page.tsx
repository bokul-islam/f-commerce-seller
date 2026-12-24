import { getCurrentUser } from "@/lib/auth";
import { getOrders } from "@/lib/data";
import CustomersClient from "./customers-client";

export default async function Customers() {
  const user = await getCurrentUser();
  const orders = await getOrders(user?.shopId ?? null);
  return <CustomersClient orders={orders} />;
}
