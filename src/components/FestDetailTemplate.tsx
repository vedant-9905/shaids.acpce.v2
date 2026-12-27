"use client";

import { useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, MapPin, Music, Sparkles, Trophy, Users, X } from "lucide-react";
import { AcademicYearSelector, FutureYearAnnouncement } from "@/components/AcademicYearSelector";
import TextReveal from "@/components/TextReveal";
import { useContent, type FestSubEvent } from "@/context/content-context";
import { useCurrentAcademicYear } from "@/lib/use-academic-year";
import { useDialogBehavior } from "@/lib/use-dialog";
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

const ICON_BY_FEST = {
  vectors: Sparkles,
  kurukshetra: Trophy,
  rhythms: Music,
} as const;

export default function FestDetailTemplate({ config }: { config: FestDetailConfig }) {
  const { festSubEvents, festGalleries } = useContent();
  const currentYear = useCurrentAcademicYear();
  const [manualYear, setManualYear] = useState<string | null>(null);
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
  const Icon = ICON_BY_FEST[config.festId];

  const openLightbox = (images: string[], index: number, title: string) => {
    const clean = images.filter(Boolean);
    if (clean.length === 0) return;
    setLightboxState({ images: clean, index, title });
  };

  return (
    <div
      className="w-full min-h-dvh bg-[#02040a] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] md:pt-32 pb-24 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-8"
      data-theme="dark"
    >
      <div className="layout-block max-w-7xl mx-auto space-y-12">
        <Link
          href="/events"
          className="inline-flex items-center gap-2 font-mono text-xs text-[#a3a3a3] hover:text-[#0e76ff] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> BACK TO EVENTS HUB
        </Link>

        {/* Header Banner */}
        <div className="border-b border-[#262626] pb-10 space-y-4">
          <div className={`mono-small font-bold flex items-center gap-2 ${config.accentTextClass}`}>
            <Icon className="w-4 h-4" />
            {config.badge.toUpperCase()}
          </div>

          <TextReveal
            text={config.title}
            as="h1"
            className="text-[clamp(2.25rem,9vw,6rem)] font-bold tracking-tighter leading-none font-sans"
          />

          <p className="body-large text-[#a3a3a3] max-w-3xl font-medium leading-relaxed">
            {config.description}
          </p>

          <div className="flex flex-wrap gap-6 pt-2 font-mono text-xs text-[#a3a3a3]">
            <span className="flex items-center gap-2">
              <MapPin className={`w-4 h-4 ${config.accentTextClass}`} />
              {config.location}
            </span>
            <span className="flex items-center gap-2">
              <Users className={`w-4 h-4 ${config.accentTextClass}`} />
              {config.participants}
            </span>
          </div>
        </div>

        {/* Departmental Sub-Events Grid */}
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className={`mono-small font-bold ${config.accentTextClass}`}>
              {config.subEventsHeading}
            </div>
            <AcademicYearSelector
              years={years}
              selectedYear={effectiveYear}
              onSelect={setManualYear}
            />
          </div>

          {allFestSubEvents.length === 0 ? (
            <div className="card-frosted p-8 border border-white/10 text-center font-mono text-xs text-[#a3a3a3]">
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {subEvents.map((sub) => {
                const subPhotos = [sub.image, ...(sub.eventGallery || [])].filter(Boolean);
                return (
                  <div
                    key={sub.id}
                    className="card-frosted p-6 border border-white/10 has-pin has-pin--light flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-4">
                      {sub.image && (
                        <button
                          type="button"
                          onClick={() => openLightbox(subPhotos, 0, sub.title)}
                          className="relative w-full aspect-[16/9] bg-[#080d1a] border border-[#262626] overflow-hidden block cursor-pointer group"
                          aria-label={`Open gallery for ${sub.title}`}
                        >
                          <Image
                            src={sub.image}
                            alt={sub.title}
                            fill
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                            unoptimized={sub.image.startsWith("data:")}
                          />
                        </button>
                      )}

                      <div
                        className={`mono-small border px-2 py-0.5 text-[10px] w-fit font-bold ${config.accentBadgeClass}`}
                      >
                        {config.title} EVENT
                      </div>

                      <h2 className="text-xl font-bold font-sans text-white">{sub.title}</h2>
                      <p className="text-xs text-[#a3a3a3] leading-relaxed line-clamp-3">
                        {sub.desc || sub.detailedInfo}
                      </p>

                      {sub.organizer && (
                        <div className="text-[11px] font-mono text-[#a3a3a3]">
                          Organizers: <span className="text-white">{sub.organizer}</span>
                        </div>
                      )}

                      {(sub.winner || sub.runnerUp) && (
                        <div className="pt-3 border-t border-[#262626] space-y-1 font-mono text-xs">
                          {sub.winner && (
                            <div className={`${config.accentTextClass} font-bold flex items-center gap-1.5`}>
                              <Trophy className="w-3.5 h-3.5 shrink-0" /> WINNER: {sub.winner}
                            </div>
                          )}
                          {sub.runnerUp && (
                            <div className="text-[#a3a3a3] flex items-center gap-1.5">
                              <Trophy className="w-3.5 h-3.5 shrink-0 text-[#a3a3a3]" /> RUNNER UP:{" "}
                              {sub.runnerUp}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedSubEvent(sub)}
                      className="w-full py-2.5 border border-white/15 bg-[#080d1a] text-white hover:border-[#0e76ff] hover:text-[#0e76ff] font-mono text-xs font-bold transition-colors cursor-pointer"
                    >
                      View Event Info &amp; Gallery
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Fest Gallery */}
        {gallery.length > 0 && (
          <div className="space-y-6 pt-8 border-t border-[#262626]">
            <div className="flex items-center justify-between gap-4">
              <div className={`mono-small font-bold ${config.accentTextClass}`}>
                {config.galleryHeading}
              </div>
              <span className="mono-small text-[#a3a3a3]">{gallery.length} Photos</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {gallery.map((url, idx) => (
                <button
                  key={`${url}-${idx}`}
                  type="button"
                  onClick={() => openLightbox(gallery, idx, `${config.title} Gallery`)}
                  className="relative card-frosted overflow-hidden aspect-video border border-white/10 cursor-pointer group"
                >
                  <Image
                    src={url}
                    alt={`${config.title} Gallery ${idx + 1}`}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    unoptimized={url.startsWith("data:")}
                  />
                </button>
              ))}
            </div>
          </div>
        )}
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
            className="card-frosted max-w-2xl w-full p-6 md:p-8 border border-white/15 has-pin has-pin--light bg-[#060b16] space-y-6 my-8 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#262626] pb-4">
              <div className="space-y-2">
                <span className={`mono-small border px-2.5 py-0.5 text-[10px] font-bold inline-block ${config.accentBadgeClass}`}>
                  {config.title}
                </span>
                <h2 className="text-2xl font-bold font-sans text-white">
                  {selectedSubEvent.title}
                </h2>
                {selectedSubEvent.organizer && (
                  <p className="text-xs font-mono text-[#a3a3a3]">
                    Organized by: {selectedSubEvent.organizer}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedSubEvent(null)}
                className="p-2 border border-[#262626] text-[#a3a3a3] hover:text-white cursor-pointer shrink-0"
                aria-label="Close sub-event details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-[#a3a3a3] leading-relaxed whitespace-pre-wrap">
              {selectedSubEvent.detailedInfo || selectedSubEvent.desc}
            </p>

            {(selectedSubEvent.winner || selectedSubEvent.runnerUp) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-[#080d1a] border border-[#262626] font-mono text-xs">
                <div>
                  <div className="text-[#a3a3a3] text-[10px] mb-1">WINNER</div>
                  <div className={`${config.accentTextClass} font-bold`}>
                    {selectedSubEvent.winner || "TBD"}
                  </div>
                </div>
                <div>
                  <div className="text-[#a3a3a3] text-[10px] mb-1">RUNNER-UP</div>
                  <div className="text-white font-bold">
                    {selectedSubEvent.runnerUp || "TBD"}
                  </div>
                </div>
              </div>
            )}

            {selectedSubEvent.eventGallery && selectedSubEvent.eventGallery.length > 0 && (
              <div className="space-y-3 pt-2 border-t border-[#262626]">
                <div className={`mono-small font-bold ${config.accentTextClass}`}>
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
                      className="relative aspect-video border border-white/10 overflow-hidden bg-[#080d1a] cursor-pointer"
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
