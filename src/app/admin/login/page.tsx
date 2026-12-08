import type { Metadata } from "next";
import AdminLoginClient from "@/components/admin/AdminLoginClient";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Admin Portal",
  description: "Authorized administrator sign-in for the SHAIDS ACPCE portal.",
  path: "/admin/login",
  noIndex: true,
});

export default function AdminLoginPage() {
  return <AdminLoginClient />;
}
