import type { Metadata } from "next";
import ProjectsClient from "@/components/about/ProjectsClient";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Best Capstone Projects & Innovations",
  description:
    "Outstanding final-year capstones, research prototypes, and student AI & Data Science innovations at ACPCE.",
  path: "/about/achievements/projects",
});

export default function AboutAchievementsProjectsPage() {
  return <ProjectsClient />;
}
