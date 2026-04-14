import AuthLoginClient from "./";
import type { Metadata } from "next";
import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Espoire Consulting - Login",
  description: "Espoire Consulting",
};

export default async function AuthLoginServer() {
  const session = await auth();

  const roleRedirectMap: Record<string, string> = {
    psikolog: "/psikolog",
    admin: "/admin",
    superadmin: "/superadmin",
    user: "/",
  };

  const role = session?.user?.role;

  role && roleRedirectMap[role] && redirect(roleRedirectMap[role]);

  return <AuthLoginClient />;
}
