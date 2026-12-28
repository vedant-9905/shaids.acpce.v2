import type { Metadata } from "next";
import FestDetailTemplate from "@/components/FestDetailTemplate";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "VECTORS 2026 | Flagship Technical Fest",
  description:
    "The premier college-wide Technical Symposium featuring AI & DS events, competitive coding arenas, model deployments, and innovation exhibitions.",
  path: "/events/fests/vectors",
});

export default function VectorsFestPage() {
  return (
    <FestDetailTemplate
      config={{
        festId: "vectors",
        title: "VECTORS 2026",
        badge: "College Flagship Technical Fest",
        location: "ACPCE Campus Auditorium & Labs",
        participants: "500+ Participants",
        description:
          "The premier college-wide Technical Symposium. Featuring AI & DS Departmental events, competitive coding arenas, model deployments, and innovation exhibitions.",
        subEventsHeading: "SUB-EVENTS & WINNERS",
        emptySubEventsMessage:
          "No sub-events currently registered for VECTORS 2026. Manage events in the Admin Portal!",
        galleryHeading: "VECTORS FESTIVAL GALLERY",
        accentTextClass: "text-emerald-400",
        accentBadgeClass: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
      }}
    />
  );
}
