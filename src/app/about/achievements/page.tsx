import type { Metadata } from "next";
import AchievementsHubClient from "@/components/about/AchievementsHubClient";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Achievements & Academic Toppers",
  description:
    "Department accolades, semester academic toppers, domain awards, NPTEL certifications, highlights, and best capstone projects.",
  path: "/about/achievements",
});

export default function AboutAchievementsPage() {
  return <AchievementsHubClient />;
}
