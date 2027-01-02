"use client";

import { useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Code, ExternalLink, GraduationCap, Users, X } from "lucide-react";
import { AcademicYearSelector, FutureYearAnnouncement } from "@/components/AcademicYearSelector";
import { useContent, type ProjectItem } from "@/context/content-context";
import { useCurrentAcademicYear } from "@/lib/use-academic-year";
import { useQueryParam } from "@/lib/use-query-param";
import {
  buildCommitteeYears,
  normalizeAcademicYear,
  resolveDefaultAcademicYear,
  resolveLatestPopulatedAcademicYear,
  sanitizeSafeUrl,
} from "@/lib/utils";
import { useDialogBehavior } from "@/lib/use-dialog";

const ImageLightbox = dynamic(() => import("@/components/ImageLightbox"), { ssr: false });

export default function ProjectsClient() {
  const { projects } = useContent();
  const currentYear = useCurrentAcademicYear();
  const [manualYear, setManualYear] = useQueryParam("year");
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const years = useMemo(
    () => buildCommitteeYears(currentYear, projects.map((p) => p.academicYear)),
    [currentYear, projects]
  );
  const latestPopulatedYear = useMemo(
    () => resolveLatestPopulatedAcademicYear(projects, currentYear),
    [projects, currentYear]
  );
  const effectiveYear = useMemo(
    () => manualYear ?? resolveDefaultAcademicYear(projects, currentYear),
    [manualYear, projects, currentYear]
  );
  const yearProjects = useMemo(
    () => projects.filter((p) => normalizeAcademicYear(p.academicYear) === effectiveYear),
    [projects, effectiveYear]
  );
  const [lightboxState, setLightboxState] = useState<{
    images: string[];
    index: number;
    title: string;
  } | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  useDialogBehavior(
    Boolean(selectedProject && !lightboxState),
    () => setSelectedProject(null),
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
              Best Capstone Projects
            </h1>
            <p className="mt-4 text-[17px] md:text-[19px] text-[#b9cde6]/80 max-w-3xl leading-[1.45]">
              Showcasing outstanding final-year capstones, research prototypes, and award-winning
              student innovations.
            </p>
          </div>
          <AcademicYearSelector
            years={years}
            selectedYear={effectiveYear}
            onSelect={setManualYear}
          />
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="card-frosted p-8 border border-white/10 text-center font-mono text-xs text-[#a3a3a3]">
          Capstone project showcase records are currently being updated.
        </div>
      ) : yearProjects.length === 0 ? (
        <FutureYearAnnouncement
          selectedYear={effectiveYear}
          latestPopulatedYear={latestPopulatedYear}
          itemLabel="capstone projects"
          onJumpToLatest={setManualYear}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {yearProjects.map((proj) => {
            const allPhotos = [proj.image, ...(proj.gallery || [])].filter(Boolean);
            return (
              <div
                key={proj.id}
                className="card-frosted p-6 border border-white/10 has-pin has-pin--light flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  {proj.image && (
                    <button
                      type="button"
                      onClick={() => openGallery(allPhotos, 0, proj.title)}
                      className="relative w-full aspect-[16/9] bg-[#080d1a] border border-[#262626] overflow-hidden block cursor-pointer group"
                      aria-label={`Open gallery for ${proj.title}`}
                    >
                      <Image
                        src={proj.image}
                        alt={proj.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                        unoptimized={proj.image.startsWith("data:")}
                      />
                    </button>
                  )}

                  <span className="mono-small bg-[#0e76ff]/20 text-[#0e76ff] border border-[#0e76ff]/30 px-2.5 py-0.5 text-[10px] font-bold inline-block">
                    {proj.category}
                  </span>

                  <h2 className="text-xl font-bold font-sans text-white">{proj.title}</h2>
                  <p className="text-xs text-[#a3a3a3] leading-relaxed line-clamp-3">
                    {proj.abstract}
                  </p>

                  {proj.techStack && proj.techStack.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {proj.techStack.map((tech, idx) => (
                        <span
                          key={`${tech}-${idx}`}
                          className="mono-small text-[10px] text-white bg-[#080d1a] px-2 py-0.5 border border-[#262626]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="text-[11px] font-mono text-[#a3a3a3] pt-1">
                    Team: {proj.team.length > 0 ? proj.team.join(", ") : "SHAIDS Students"}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedProject(proj)}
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
      {selectedProject &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedProject.title}
            data-lenis-prevent
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedProject(null);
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
                <span className="mono-small bg-[#0e76ff]/20 text-[#0e76ff] border border-[#0e76ff]/30 px-2.5 py-0.5 text-[10px] font-bold inline-block">
                  {selectedProject.category}
                </span>
                <h2 className="text-2xl font-bold font-sans text-white">{selectedProject.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="p-2 border border-[#262626] text-[#a3a3a3] hover:text-white cursor-pointer shrink-0"
                aria-label="Close project details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-[#a3a3a3] leading-relaxed whitespace-pre-wrap">
              {selectedProject.abstract}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-[#080d1a] border border-[#262626] font-mono text-xs">
              <div>
                <div className="text-[#a3a3a3] text-[10px] mb-1 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-[#0e76ff]" /> TEAM MEMBERS
                </div>
                <div className="text-white font-bold">
                  {selectedProject.team.length > 0
                    ? selectedProject.team.join(", ")
                    : "SHAIDS Students"}
                </div>
              </div>
              <div>
                <div className="text-[#a3a3a3] text-[10px] mb-1 flex items-center gap-1">
                  <GraduationCap className="w-3.5 h-3.5 text-[#0e76ff]" /> FACULTY ADVISOR
                </div>
                <div className="text-white font-bold">{selectedProject.advisor}</div>
              </div>
            </div>

            {selectedProject.techStack && selectedProject.techStack.length > 0 && (
              <div className="space-y-2">
                <div className="mono-small text-[#0e76ff] font-bold">TECHNOLOGIES USED</div>
                <div className="flex flex-wrap gap-2">
                  {selectedProject.techStack.map((tech, idx) => (
                    <span
                      key={`${tech}-${idx}`}
                      className="mono-small text-xs text-white bg-[#080d1a] px-3 py-1 border border-[#262626]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {(sanitizeSafeUrl(selectedProject.github) || sanitizeSafeUrl(selectedProject.demo)) && (
              <div className="flex flex-wrap gap-3 font-mono text-xs">
                {sanitizeSafeUrl(selectedProject.github) && (
                  <a
                    href={sanitizeSafeUrl(selectedProject.github)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 border border-[#262626] bg-[#080d1a] text-white hover:border-[#0e76ff] inline-flex items-center gap-2"
                  >
                    <Code className="w-4 h-4 text-[#0e76ff]" /> REPOSITORY
                  </a>
                )}
                {sanitizeSafeUrl(selectedProject.demo) && (
                  <a
                    href={sanitizeSafeUrl(selectedProject.demo)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-[#0e76ff] text-white hover:bg-[#0062df] inline-flex items-center gap-2 font-bold"
                  >
                    LIVE DEMO <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            )}

            {selectedProject.gallery && selectedProject.gallery.length > 0 && (
              <div className="space-y-3 pt-2 border-t border-[#262626]">
                <div className="mono-small text-[#0e76ff] font-bold">PROJECT SNAPSHOTS</div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {selectedProject.gallery.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => openGallery(selectedProject.gallery, idx, selectedProject.title)}
                      className="relative aspect-video border border-white/10 overflow-hidden bg-[#080d1a] cursor-pointer"
                    >
                      <Image
                        src={imgUrl}
                        alt={`${selectedProject.title} snapshot ${idx + 1}`}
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
