import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getAdminData } from "@/lib/data";
import AdminClient from "./admin-client";

export default async function Admin() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/dashboard");
  const data = await getAdminData();
  return <AdminClient {...data} demo={user.demo} />;
}
