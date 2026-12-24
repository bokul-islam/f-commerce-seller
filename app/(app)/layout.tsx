import { redirect } from "next/navigation";
import Shell from "@/components/shell";
import { getCurrentUser } from "@/lib/auth";
import { getShopSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const settings = await getShopSettings(user.shopId);
  const usage = settings.orderLimit
    ? Math.min(100, Math.round((settings.ordersThisMonth / settings.orderLimit) * 100))
    : 0;
  return (
    <Shell
      shopName={user.shopName}
      isAdmin={user.role === "admin"}
      demo={user.demo}
      packageLabel={`${settings.packageName} প্যাকেজ`}
      packageSub={settings.orderLimit
        ? `এই মাসে ${settings.ordersThisMonth}/${settings.orderLimit} অর্ডার`
        : `এই মাসে ${settings.ordersThisMonth} অর্ডার (আনলিমিটেড)`}
      usagePercent={usage}
    >
      {children}
    </Shell>
  );
}
