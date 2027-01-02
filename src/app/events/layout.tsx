import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Events & Fests",
  description:
    "Explore workshops, hackathons, industrial visits, and flagship festivals (VECTORS, KURUKSHETRA, RHYTHMS) hosted by SHAIDS at ACPCE.",
  path: "/events",
});

export default function EventsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
