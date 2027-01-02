import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Student Resources",
  description:
    "Curated lecture notes, syllabi, question papers, lab manuals, roadmaps, and repositories for AI & Data Science students at ACPCE.",
  path: "/resources",
});

export default function ResourcesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
