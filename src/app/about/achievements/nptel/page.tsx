import type { Metadata } from "next";
import NptelClient from "@/components/about/NptelClient";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "NPTEL Elite Certifications",
  description:
    "SWAYAM NPTEL National Level Certifications earned by AI & DS students and faculty at ACPCE.",
  path: "/about/achievements/nptel",
});

export default function AboutAchievementsNptelPage() {
  return <NptelClient />;
}
