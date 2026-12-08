import type { Metadata } from "next";
import HighlightsClient from "@/components/about/HighlightsClient";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Department Accolades & Highlights",
  description:
    "National hackathon victories, intercollegiate trophies, and competition milestones achieved by AI & DS students at ACPCE.",
  path: "/about/achievements/highlights",
});

export default function AboutAchievementsHighlightsPage() {
  return <HighlightsClient />;
}
