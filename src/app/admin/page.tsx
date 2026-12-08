import type { Metadata } from "next";
import AdminDashboardClient from "@/components/admin/AdminDashboardClient";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Admin Portal",
  description: "SHAIDS ACPCE content management dashboard.",
  path: "/admin",
  noIndex: true,
});

export default function AdminDashboardPage() {
  return <AdminDashboardClient />;
}
