"use client";

import { useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Calendar, MapPin, Trophy, Users, X } from "lucide-react";
import { AcademicYearSelector, FutureYearAnnouncement } from "@/components/AcademicYearSelector";
import { useContent, type HighlightItem } from "@/context/content-context";
import { useCurrentAcademicYear } from "@/lib/use-academic-year";
import { useQueryParam } from "@/lib/use-query-param";
import {
  buildCommitteeYears,
  formatDisplayDate,
  normalizeAcademicYear,
  resolveDefaultAcademicYear,
  resolveLatestPopulatedAcademicYear,
} from "@/lib/utils";
import { useDialogBehavior } from "@/lib/use-dialog";

const ImageLightbox = dynamic(() => import("@/components/ImageLightbox"), { ssr: false });

export default function HighlightsClient() {
  const { highlights } = useContent();
  const currentYear = useCurrentAcademicYear();
  const [manualYear, setManualYear] = useQueryParam("year");
  const [selectedHighlight, setSelectedHighlight] = useState<HighlightItem | null>(null);

  const years = useMemo(
    () => buildCommitteeYears(currentYear, highlights.map((h) => h.academicYear)),
    [currentYear, highlights]
  );
  const latestPopulatedYear = useMemo(
    () => resolveLatestPopulatedAcademicYear(highlights, currentYear),
    [highlights, currentYear]
  );
  const effectiveYear = useMemo(
    () => manualYear ?? resolveDefaultAcademicYear(highlights, currentYear),
    [manualYear, highlights, currentYear]
  );
  const yearHighlights = useMemo(
    () => highlights.filter((h) => normalizeAcademicYear(h.academicYear) === effectiveYear),
    [highlights, effectiveYear]
  );
  const [lightboxState, setLightboxState] = useState<{
    images: string[];
    index: number;
    title: string;
  } | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  useDialogBehavior(
    Boolean(selectedHighlight && !lightboxState),
    () => setSelectedHighlight(null),
    modalRef
  );

  const openGallery = (images: string[], index: number, title: string) => {
    const clean = images.filter(Boolean);
    if (clean.length === 0) return;
    setLightboxState({ images: clean, index, title });
  };

  return (
    <div className="pt-2 md:pt-4 pb-16 space-y-12">
      <div className="pb-10 md:pb-12 border-b border-dotted border-white/[0.16]">
        <Link
          href="/about/achievements"
          className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[1.2px] text-[#8a98ab] hover:text-white transition-colors mb-6 focus-visible:outline-none focus-visible:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          BACK TO ACHIEVEMENTS HUB
        </Link>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-5">
          <div>
            <h1
              className="font-sans font-normal tracking-[-0.04em] leading-[1.02] text-white"
              style={{ fontSize: "clamp(2rem, 4.8vw, 3.5rem)" }}
            >
              National &amp; Intercollegiate Highlights
            </h1>
            <p className="mt-4 text-[17px] md:text-[19px] text-[#b9cde6]/80 max-w-3xl leading-[1.45]">
              Celebrating national hackathon victories, intercollegiate technical trophies, and
              high-impact research publications.
            </p>
          </div>
          <AcademicYearSelector
            years={years}
            selectedYear={effectiveYear}
            onSelect={setManualYear}
          />
        </div>
      </div>

      {highlights.length === 0 ? (
        <div className="card-frosted p-8 border border-white/10 text-center font-mono text-xs text-[#a3a3a3]">
          Departmental accolades and competition highlights are currently being updated.
        </div>
      ) : yearHighlights.length === 0 ? (
        <FutureYearAnnouncement
          selectedYear={effectiveYear}
          latestPopulatedYear={latestPopulatedYear}
          itemLabel="highlights"
          onJumpToLatest={setManualYear}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {yearHighlights.map((item) => {
            const allPhotos = [item.image, ...(item.gallery || [])].filter(Boolean);
            return (
              <div
                key={item.id}
                className="card-frosted p-6 border border-white/10 has-pin has-pin--light flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  {item.image && (
                    <button
                      type="button"
                      onClick={() => openGallery(allPhotos, 0, item.title)}
                      className="relative w-full aspect-[16/9] bg-[#080d1a] border border-[#262626] overflow-hidden block cursor-pointer group"
                      aria-label={`Open gallery for ${item.title}`}
                    >
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                        unoptimized={item.image.startsWith("data:")}
                      />
                    </button>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="mono-small bg-[#0e76ff]/20 text-[#0e76ff] border border-[#0e76ff]/30 px-2.5 py-0.5 text-[10px] font-bold">
                      {item.category}
                    </span>
                    {item.achievement && (
                      <span className="mono-small bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-bold">
                        {item.achievement}
                      </span>
                    )}
                  </div>

                  <h2 className="text-xl font-bold font-sans text-white">{item.title}</h2>
                  <p className="text-xs text-[#a3a3a3] leading-relaxed line-clamp-3">
                    {item.description}
                  </p>

                  <div className="space-y-1.5 font-mono text-[11px] text-[#a3a3a3] pt-2">
                    <div className="flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-[#0e76ff] shrink-0" />
                      <span className="truncate">{item.team}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#0e76ff] shrink-0" />
                      <span className="truncate">{item.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-[#0e76ff] shrink-0" />
                      <span>{formatDisplayDate(item.date)}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedHighlight(item)}
                  className="w-full py-2.5 border border-[#0e76ff]/40 bg-[#080d1a] text-[#0e76ff] hover:bg-[#0e76ff] hover:text-white font-mono text-xs font-bold transition-colors cursor-pointer"
                >
                  View Full Details &amp; Gallery
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      {selectedHighlight &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedHighlight.title}
            data-lenis-prevent
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedHighlight(null);
            }}
            className="fixed inset-0 z-[2000] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div
              ref={modalRef}
              tabIndex={-1}
              data-lenis-prevent
              className="card-frosted max-w-2xl w-full p-6 md:p-8 border border-white/15 has-pin has-pin--light bg-[#060b16] space-y-6 my-8 max-h-[88dvh] overflow-y-auto overscroll-contain modal-scroll focus:outline-none"
            >
            <div className="flex items-start justify-between gap-4 border-b border-[#262626] pb-4">
              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  <span className="mono-small bg-[#0e76ff]/20 text-[#0e76ff] border border-[#0e76ff]/30 px-2.5 py-0.5 text-[10px] font-bold">
                    {selectedHighlight.category}
                  </span>
                  {selectedHighlight.achievement && (
                    <span className="mono-small bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-bold">
                      {selectedHighlight.achievement}
                    </span>
                  )}
                </div>
                <h2 className="text-2xl font-bold font-sans text-white">
                  {selectedHighlight.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedHighlight(null)}
                className="p-2 border border-[#262626] text-[#a3a3a3] hover:text-white cursor-pointer shrink-0"
                aria-label="Close highlight details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-[#a3a3a3] leading-relaxed whitespace-pre-wrap">
              {selectedHighlight.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-[#080d1a] border border-[#262626] font-mono text-xs">
              <div>
                <div className="text-[#a3a3a3] text-[10px] mb-1 flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5 text-[#0e76ff]" /> AWARD / PLACEMENT
                </div>
                <div className="text-white font-bold">
                  {selectedHighlight.achievement || "Recognition"}
                </div>
              </div>
              <div>
                <div className="text-[#a3a3a3] text-[10px] mb-1 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-[#0e76ff]" /> TEAM / CONTRIBUTORS
                </div>
                <div className="text-white font-bold">{selectedHighlight.team}</div>
              </div>
              <div>
                <div className="text-[#a3a3a3] text-[10px] mb-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#0e76ff]" /> LOCATION
                </div>
                <div className="text-white">{selectedHighlight.location}</div>
              </div>
              <div>
                <div className="text-[#a3a3a3] text-[10px] mb-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#0e76ff]" /> DATE
                </div>
                <div className="text-white">{formatDisplayDate(selectedHighlight.date)}</div>
              </div>
            </div>

            {selectedHighlight.gallery && selectedHighlight.gallery.length > 0 && (
              <div className="space-y-3 pt-2 border-t border-[#262626]">
                <div className="mono-small text-[#0e76ff] font-bold">ACCOLADE SNAPSHOTS</div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {selectedHighlight.gallery.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() =>
                        openGallery(selectedHighlight.gallery, idx, selectedHighlight.title)
                      }
                      className="relative aspect-video border border-white/10 overflow-hidden bg-[#080d1a] cursor-pointer"
                    >
                      <Image
                        src={imgUrl}
                        alt={`${selectedHighlight.title} snapshot ${idx + 1}`}
                        fill
                        sizes="200px"
                        className="object-cover hover:scale-105 transition-transform duration-300"
                        unoptimized={imgUrl.startsWith("data:")}
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>,
          document.body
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
