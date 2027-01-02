import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Faculty & Staff",
  description:
    "Meet the faculty mentors, Head of Department, and researchers guiding the Department of Artificial Intelligence & Data Science at ACPCE.",
  path: "/staff",
});

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  return children;
}
