import { googleConfigured } from "@/lib/google";
import { getDb } from "@/lib/db";
import LoginForm from "./login-form";

export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <LoginForm
      googleEnabled={googleConfigured() && Boolean(getDb())}
      googleError={error}
    />
  );
}
