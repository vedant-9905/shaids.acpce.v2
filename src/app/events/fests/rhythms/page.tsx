import type { Metadata } from "next";
import FestDetailTemplate from "@/components/FestDetailTemplate";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "RHYTHMS 2026 | Annual Cultural Fest",
  description:
    "The annual grand celebration of music, dance, theater, fashion runway, and artistic talent at ACPCE.",
  path: "/events/fests/rhythms",
});

export default function RhythmsFestPage() {
  return (
    <FestDetailTemplate
      config={{
        festId: "rhythms",
        title: "RHYTHMS 2026",
        badge: "Annual Flagship Cultural Fest",
        location: "Main Campus Open Amphitheater",
        participants: "1000+ Attendees",
        description:
          "The annual grand celebration of music, dance, theater, fashion runway, and artistic talent.",
        subEventsHeading: "CULTURAL COMPETITIONS & WINNERS",
        emptySubEventsMessage:
          "No cultural performances currently registered for RHYTHMS 2026.",
        galleryHeading: "RHYTHMS CULTURAL GALLERY",
        accentTextClass: "text-purple-400",
        accentBadgeClass: "bg-purple-500/20 text-purple-400 border-purple-500/30",
      }}
    />
  );
}
