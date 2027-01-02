import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Student Committee",
  description:
    "Meet the SHAIDS student committee leading technical initiatives, events, workshops, and community growth in AI & Data Science at ACPCE.",
  path: "/team",
});

export default function TeamLayout({ children }: { children: React.ReactNode }) {
  return children;
}
