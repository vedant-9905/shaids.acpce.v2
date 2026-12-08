import type { Metadata } from "next";
import FestDetailTemplate from "@/components/FestDetailTemplate";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "KURUKSHETRA 2026 | Annual Sports Fest",
  description:
    "The ultimate battleground of athletic spirit, team strategy, box cricket leagues, and competitive e-sports arenas at ACPCE.",
  path: "/events/fests/kurukshetra",
});

export default function KurukshetraFestPage() {
  return (
    <FestDetailTemplate
      config={{
        festId: "kurukshetra",
        title: "KURUKSHETRA 2026",
        badge: "Annual Flagship Sports Fest",
        location: "College Sports Ground & Turf",
        participants: "400+ Athletes",
        description:
          "The ultimate battleground of athletic spirit, team strategy, box cricket leagues, and competitive e-sports arenas.",
        subEventsHeading: "SPORTS EVENTS & TOURNAMENT WINNERS",
        emptySubEventsMessage:
          "No sports tournaments currently registered for KURUKSHETRA 2026.",
        galleryHeading: "KURUKSHETRA SPORTS GALLERY",
        accentTextClass: "text-emerald-400",
        accentBadgeClass: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
      }}
    />
  );
}
