import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = {
  title: "Sign In — Mr. Booker Desk",
  description: "Authenticate to access the Mr. Booker home services desk.",
};

export default function LoginPage() {
  return <LoginForm />;
}
