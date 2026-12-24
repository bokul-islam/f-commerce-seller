import { getCurrentUser } from "@/lib/auth";
import { getProducts } from "@/lib/data";
import ProductsClient from "./products-client";

export default async function Products() {
  const user = await getCurrentUser();
  const products = await getProducts(user?.shopId ?? null);
  return <ProductsClient products={products} demo={user?.demo ?? true} />;
}
