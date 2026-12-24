import { googleConfigured } from "@/lib/google";
import { getDb } from "@/lib/db";
import SignupForm from "./signup-form";

export default function Signup() {
  return <SignupForm googleEnabled={googleConfigured() && Boolean(getDb())} />;
}
