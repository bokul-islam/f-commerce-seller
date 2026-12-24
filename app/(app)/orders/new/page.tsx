import { getCurrentUser } from "@/lib/auth";
import { getProducts, getShopSettings } from "@/lib/data";
import NewOrderClient from "./new-order-client";

export default async function NewOrder() {
  const user = await getCurrentUser();
  const [products, settings] = await Promise.all([
    getProducts(user?.shopId ?? null),
    getShopSettings(user?.shopId ?? null),
  ]);
  return (
    <NewOrderClient
      products={products}
      deliveryInside={settings.deliveryInside}
      deliveryOutside={settings.deliveryOutside}
      demo={user?.demo ?? true}
    />
  );
}
