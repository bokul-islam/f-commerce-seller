import { getCurrentUser } from "@/lib/auth";
import { getPackages, getShopSettings } from "@/lib/data";
import SettingsClient from "./settings-client";

export default async function Settings() {
  const user = await getCurrentUser();
  const [settings, packages] = await Promise.all([
    getShopSettings(user?.shopId ?? null),
    getPackages(),
  ]);
  return <SettingsClient settings={settings} packages={packages} demo={user?.demo ?? true} />;
}
