import type { Metadata } from "next";
import AboutShell from "@/components/AboutShell";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Department Overview",
  description:
    "Explore the Department of Artificial Intelligence & Data Science at ACPCE — curriculum, vision, mission, leadership messages, and student achievements.",
  path: "/about/overview",
});

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <AboutShell>{children}</AboutShell>;
}
