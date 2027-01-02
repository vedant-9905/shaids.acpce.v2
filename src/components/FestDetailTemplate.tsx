"use client";

import { useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Plus, X } from "lucide-react";
import { AcademicYearSelector, FutureYearAnnouncement } from "@/components/AcademicYearSelector";
import PageAtmosphericBackdrop from "@/components/PageAtmosphericBackdrop";
import ScrollTextReveal from "@/components/ScrollTextReveal";
import CopyReveal from "@/components/CopyReveal";
import TextReveal from "@/components/TextReveal";
import { useContent, type FestSubEvent } from "@/context/content-context";
import { useCurrentAcademicYear } from "@/lib/use-academic-year";
import { useDialogBehavior } from "@/lib/use-dialog";
import { useQueryParam } from "@/lib/use-query-param";
import {
  buildCommitteeYears,
  normalizeAcademicYear,
  resolveDefaultAcademicYear,
  resolveLatestPopulatedAcademicYear,
} from "@/lib/utils";

const ImageLightbox = dynamic(() => import("@/components/ImageLightbox"), { ssr: false });

export interface FestDetailConfig {
  festId: "vectors" | "kurukshetra" | "rhythms";
  title: string;
  badge: string;
  location: string;
  participants: string;
  description: string;
  subEventsHeading: string;
  emptySubEventsMessage: string;
  galleryHeading: string;
  accentTextClass: string;
  accentBadgeClass: string;
}

const CLOSING_LINE_BY_FEST = {
  vectors:
    "Vectors brings builders, researchers, and designers together to turn bold technical prototypes into working systems.",
  kurukshetra:
    "Kurukshetra celebrates grit, teamwork, and sportsmanship across every pitch, court, and track at ACPCE.",
  rhythms:
    "Rhythms fills the campus with music, choreography, theatre, and the creative pulse of the department.",
} as const;

const FEST_THEMES = {
  vectors: {
    pin: "#10b981",
    highlight: "rgba(16, 185, 129, 0.28)",
    glow: "radial-gradient(ellipse 85% 48% at 50% 0%, rgba(16, 185, 129, 0.22) 0%, transparent 72%)",
    headingHover: "group-hover:text-[#a7f3d0]",
    btnHover: "group-hover/btn:bg-[#059669]",
    iconHover: "hover:bg-[#059669]",
    ring: "focus-visible:ring-[#10b981]",
    metaAccent: "text-[#34d399]",
  },
  kurukshetra: {
    pin: "#f59e0b",
    highlight: "rgba(245, 158, 11, 0.28)",
    glow: "radial-gradient(ellipse 85% 48% at 50% 0%, rgba(245, 158, 11, 0.2) 0%, transparent 72%)",
    headingHover: "group-hover:text-[#fde68a]",
    btnHover: "group-hover/btn:bg-[#d97706]",
    iconHover: "hover:bg-[#d97706]",
    ring: "focus-visible:ring-[#f59e0b]",
    metaAccent: "text-[#fbbf24]",
  },
  rhythms: {
    pin: "#e11d48",
    highlight: "rgba(225, 29, 72, 0.28)",
    glow: "radial-gradient(ellipse 85% 48% at 50% 0%, rgba(225, 29, 72, 0.22) 0%, transparent 72%)",
    headingHover: "group-hover:text-[#fecdd3]",
    btnHover: "group-hover/btn:bg-[#e11d48]",
    iconHover: "hover:bg-[#e11d48]",
    ring: "focus-visible:ring-[#e11d48]",
    metaAccent: "text-[#fb7185]",
  },
} as const;

export default function FestDetailTemplate({ config }: { config: FestDetailConfig }) {
  const { festSubEvents, festGalleries } = useContent();
  const theme = FEST_THEMES[config.festId];
  const currentYear = useCurrentAcademicYear();
  const [manualYear, setManualYear] = useQueryParam("year");
  const [selectedSubEvent, setSelectedSubEvent] = useState<FestSubEvent | null>(null);
  const [lightboxState, setLightboxState] = useState<{
    images: string[];
    index: number;
    title: string;
  } | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  useDialogBehavior(
    Boolean(selectedSubEvent && !lightboxState),
    () => setSelectedSubEvent(null),
    modalRef
  );

  const allFestSubEvents = useMemo(
    () => festSubEvents.filter((s) => s.festId === config.festId),
    [festSubEvents, config.festId]
  );
  const years = useMemo(
    () => buildCommitteeYears(currentYear, allFestSubEvents.map((s) => s.academicYear)),
    [currentYear, allFestSubEvents]
  );
  const latestPopulatedYear = useMemo(
    () => resolveLatestPopulatedAcademicYear(allFestSubEvents, currentYear),
    [allFestSubEvents, currentYear]
  );
  const effectiveYear = useMemo(
    () => manualYear ?? resolveDefaultAcademicYear(allFestSubEvents, currentYear),
    [manualYear, allFestSubEvents, currentYear]
  );
  const subEvents = useMemo(
    () => allFestSubEvents.filter((s) => normalizeAcademicYear(s.academicYear) === effectiveYear),
    [allFestSubEvents, effectiveYear]
  );
  const gallery = useMemo(
    () => (festGalleries[config.festId] || []).filter(Boolean),
    [festGalleries, config.festId]
  );

  const openLightbox = (images: string[], index: number, title: string) => {
    const clean = images.filter(Boolean);
    if (clean.length === 0) return;
    setLightboxState({ images: clean, index, title });
  };

  return (
    <div
      className="relative w-full min-h-dvh overflow-x-clip bg-[#000000] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] md:pt-32 pb-0 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-7"
      data-theme="dark"
    >
      <PageAtmosphericBackdrop />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] z-[1]"
        style={{ background: theme.glow }}
      />

      <div className="relative z-10 w-full max-w-[1440px] mx-auto">
        {/* Top Editorial Heading Band (Matches /staff exactly) */}
        <header className="pb-12 md:pb-16 border-b border-dotted border-white/[0.16]">
          <CopyReveal as="div">
            <Link
              href="/events"
              className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[1.2px] text-[#8a98ab] hover:text-white transition-colors mb-6 focus-visible:outline-none focus-visible:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              BACK TO EVENTS &amp; FESTS
            </Link>
          </CopyReveal>

          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
            <div>
              <TextReveal
                text={config.title}
                as="h1"
                highlightColor={theme.highlight}
                className="font-sans font-normal tracking-[-0.04em] leading-[0.98] text-white text-[clamp(2.25rem,6.2vw,4.5rem)]"
              />
              <CopyReveal delay={0.12} className="mt-4 text-[17px] md:text-[20px] text-[#b9cde6]/80 max-w-3xl leading-[1.45]">
                {config.description}
              </CopyReveal>
              <CopyReveal delay={0.16} className="mt-4 font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] text-[#9aa9bc] tabular-nums">
                <span className={theme.metaAccent}>{config.badge}</span> · {config.location} · {config.participants}
              </CopyReveal>
            </div>

            <CopyReveal as="div" delay={0.18} className="shrink-0 max-w-full">
              <AcademicYearSelector
                years={years}
                selectedYear={effectiveYear}
                onSelect={setManualYear}
              />
            </CopyReveal>
          </div>
        </header>

        {/* Sub-Events Asymmetric Section (Unboxed, matching /staff) */}
        <section
          className={`py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-y-10 lg:gap-x-8 ${
            gallery.length > 0 ? "border-b border-dotted border-white/[0.16]" : ""
          }`}
        >
          <CopyReveal as="div" className="lg:col-span-3">
            <h2 className="font-sans text-[22px] md:text-[26px] font-normal tracking-[-0.025em] text-white">
              Events &amp; Lineup
            </h2>
          </CopyReveal>

          <div className="lg:col-span-9">
            {allFestSubEvents.length === 0 ? (
              <div className="py-16 border-t border-dotted border-white/[0.14] font-mono text-xs text-[#94a3b8]">
                {config.emptySubEventsMessage}
              </div>
            ) : subEvents.length === 0 ? (
              <FutureYearAnnouncement
                selectedYear={effectiveYear}
                latestPopulatedYear={latestPopulatedYear}
                itemLabel={`${config.title} sub-events`}
                onJumpToLatest={setManualYear}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-12">
                {subEvents.map((sub, idx) => {
                  const subPhotos = [sub.image, ...(sub.eventGallery || [])].filter(Boolean);
                  return (
                    <article key={sub.id} className="flex flex-col h-full group">
                      {sub.image ? (
                        <button
                          type="button"
                          onClick={() => openLightbox(subPhotos, 0, sub.title)}
                          className={`relative w-full aspect-[16/10] bg-[#080d1a] overflow-hidden block cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${theme.ring}`}
                          aria-label={`Open gallery for ${sub.title}`}
                        >
                          <Image
                            src={sub.image}
                            alt={sub.title}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                            className="object-cover grayscale contrast-105 group-hover:grayscale-0 group-hover:scale-[1.03] transition-[filter,transform] duration-500"
                            unoptimized={sub.image.startsWith("data:")}
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] z-20"
                            style={{ backgroundColor: theme.pin }}
                          />
                        </button>
                      ) : (
                        <div className="relative w-full border-t border-dotted border-white/[0.16] pt-4">
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute top-[-3px] left-0 w-[6px] h-[6px]"
                            style={{ backgroundColor: theme.pin }}
                          />
                        </div>
                      )}

                      <CopyReveal as="div" delay={(idx % 3) * 0.05} className="pt-4 flex flex-col flex-1 justify-between">
                        <div>
                          <h3 className={`font-sans text-[19px] font-medium tracking-[-0.02em] leading-snug text-white ${theme.headingHover} transition-colors`}>
                            {sub.title}
                          </h3>
                          <p className="font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] text-[#9aa9bc] mt-1">
                            {config.title} EVENT
                            {sub.organizer ? ` · ${sub.organizer}` : ""}
                          </p>
                          <p className="mt-2.5 text-[14px] text-[#b9cde6]/75 leading-relaxed line-clamp-3">
                            {sub.desc || sub.detailedInfo}
                          </p>
                          {(sub.winner || sub.runnerUp) && (
                            <p className="mt-2.5 font-mono text-[10.5px] uppercase tracking-[1.1px] text-[#9aa9bc]">
                              {sub.winner ? `WINNER: ${sub.winner}` : ""}
                              {sub.winner && sub.runnerUp ? " · " : ""}
                              {sub.runnerUp ? `RUNNER-UP: ${sub.runnerUp}` : ""}
                            </p>
                          )}
                        </div>

                        <div className="pt-5 mt-auto">
                          <button
                            type="button"
                            onClick={() => setSelectedSubEvent(sub)}
                            className={`inline-flex items-center gap-[2px] min-h-[34px] group/btn cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${theme.ring}`}
                          >
                            <span className="h-[34px] px-4 bg-[#1a2029] group-hover/btn:bg-[#27303f] transition-colors flex items-center font-mono text-[10.5px] font-semibold uppercase tracking-[1.3px] text-white">
                              READ INFO
                            </span>
                            <span className={`w-[34px] h-[34px] bg-[#1a2029] ${theme.btnHover} transition-colors flex items-center justify-center text-white shrink-0`}>
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            </span>
                          </button>
                        </div>
                      </CopyReveal>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Fest Gallery Asymmetric Section */}
        {gallery.length > 0 && (
          <section className="py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-y-10 lg:gap-x-8">
            <CopyReveal as="div" className="lg:col-span-3">
              <h2 className="font-sans text-[22px] md:text-[26px] font-normal tracking-[-0.025em] text-white">
                Photo Gallery
              </h2>
            </CopyReveal>

            <div className="lg:col-span-9 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {gallery.map((url, idx) => (
                <button
                  key={`${url}-${idx}`}
                  type="button"
                  onClick={() => openLightbox(gallery, idx, `${config.title} Gallery`)}
                  className={`relative overflow-hidden aspect-video bg-[#080d1a] cursor-pointer group focus-visible:outline-none focus-visible:ring-2 ${theme.ring}`}
                  aria-label={`View ${config.title} photo ${idx + 1}`}
                >
                  <Image
                    src={url}
                    alt={`${config.title} Gallery ${idx + 1}`}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 18vw"
                    className="object-cover grayscale contrast-105 group-hover:grayscale-0 group-hover:scale-105 transition-[filter,transform] duration-500"
                    unoptimized={url.startsWith("data:")}
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] z-10"
                    style={{ backgroundColor: theme.pin }}
                  />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Closing Scroll-Scrubbed Statement flowing directly into Footer (#0a234e) */}
        <div className="pt-8 pb-4">
          <ScrollTextReveal tone="dark" text={CLOSING_LINE_BY_FEST[config.festId]} />
        </div>
      </div>

      {/* Sub-Event Detail Modal */}
      {selectedSubEvent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedSubEvent.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedSubEvent(null);
          }}
          className="fixed inset-0 z-[1050] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            ref={modalRef}
            tabIndex={-1}
            className="relative max-w-2xl w-full p-6 md:p-8 bg-[#060f20] border-t border-dotted border-white/[0.24] space-y-6 my-8 max-h-[90dvh] overflow-y-auto"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px]"
              style={{ backgroundColor: theme.pin }}
            />

            <div className="flex items-start justify-between gap-4 border-b border-dotted border-white/[0.16] pb-4">
              <div className="space-y-1.5">
                <p className="font-mono text-[10.5px] uppercase tracking-[1.2px] text-[#9aa9bc]">
                  {config.title}
                </p>
                <h2 className="text-[22px] md:text-[26px] font-normal tracking-[-0.025em] font-sans text-white">
                  {selectedSubEvent.title}
                </h2>
                {selectedSubEvent.organizer && (
                  <p className="text-[10.5px] font-mono uppercase tracking-[1.2px] text-[#8a98ab]">
                    Organized by {selectedSubEvent.organizer}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedSubEvent(null)}
                className={`w-[34px] h-[34px] bg-[#1a2029] ${theme.iconHover} text-white transition-colors flex items-center justify-center cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 ${theme.ring}`}
                aria-label="Close sub-event details"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <p className="text-[15px] text-[#b9cde6]/80 leading-relaxed whitespace-pre-wrap">
              {selectedSubEvent.detailedInfo || selectedSubEvent.desc}
            </p>

            {(selectedSubEvent.winner || selectedSubEvent.runnerUp) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-dotted border-white/[0.14] font-mono text-[11px] uppercase tracking-[1.1px]">
                <div>
                  <div className="text-[#8a98ab] text-[10px] mb-1">WINNER</div>
                  <div className="text-white font-medium">{selectedSubEvent.winner || "TBD"}</div>
                </div>
                <div>
                  <div className="text-[#8a98ab] text-[10px] mb-1">RUNNER-UP</div>
                  <div className="text-[#b9cde6] font-medium">
                    {selectedSubEvent.runnerUp || "TBD"}
                  </div>
                </div>
              </div>
            )}

            {selectedSubEvent.eventGallery && selectedSubEvent.eventGallery.length > 0 && (
              <div className="space-y-3">
                <div className="font-mono text-[10.5px] uppercase tracking-[1.2px] text-[#9aa9bc]">
                  EVENT SNAPSHOTS
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {selectedSubEvent.eventGallery.map((url, idx) => (
                    <button
                      key={`${url}-${idx}`}
                      type="button"
                      onClick={() =>
                        openLightbox(selectedSubEvent.eventGallery, idx, selectedSubEvent.title)
                      }
                      className={`relative aspect-video overflow-hidden bg-[#080d1a] cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${theme.ring}`}
                      aria-label={`View snapshot ${idx + 1} for ${selectedSubEvent.title}`}
                    >
                      <Image
                        src={url}
                        alt={`${selectedSubEvent.title} snapshot ${idx + 1}`}
                        fill
                        sizes="200px"
                        className="object-cover hover:scale-105 transition-transform duration-300"
                        unoptimized={url.startsWith("data:")}
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {lightboxState && (
        <ImageLightbox
          isOpen={Boolean(lightboxState)}
          onClose={() => setLightboxState(null)}
          images={lightboxState.images}
          initialIndex={lightboxState.index}
          title={lightboxState.title}
        />
      )}
    </div>
  );
}
