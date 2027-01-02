"use client";

import { useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Music, Plus, Sparkles, Trophy, X } from "lucide-react";
import { AcademicYearSelector, FutureYearAnnouncement } from "@/components/AcademicYearSelector";
import KineticGalleryCarousel from "@/components/KineticGalleryCarousel";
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

const FLAGSHIP_FEST_CARDS = [
  {
    id: "vectors" as const,
    index: "01",
    title: "VECTORS 2026",
    subtitle: "TECHNICAL FEST",
    desc: "AI Hackathons, CodeSprint, Project Expo & Tech Papers.",
    gradient: "linear-gradient(180deg, #d1fae5 0%, #34d399 46%, #065f46 100%)",
    pinColor: "#10b981",
    metaClass: "text-[#022c22]/85",
    arrowInkClass: "text-[#022c22]",
    ringClass: "focus-visible:ring-[#10b981]",
    icon: Sparkles,
    href: "/events/fests/vectors",
  },
  {
    id: "kurukshetra" as const,
    index: "02",
    title: "KURUKSHETRA 2026",
    subtitle: "SPORTS FEST",
    desc: "Cricket, Football, Turf Leagues & Track Events.",
    gradient: "linear-gradient(180deg, #fef3c7 0%, #f5b942 46%, #92400e 100%)",
    pinColor: "#f59e0b",
    metaClass: "text-[#451a03]/85",
    arrowInkClass: "text-[#451a03]",
    ringClass: "focus-visible:ring-[#f59e0b]",
    icon: Trophy,
    href: "/events/fests/kurukshetra",
  },
  {
    id: "rhythms" as const,
    index: "03",
    title: "RHYTHMS 2026",
    subtitle: "CULTURAL FEST",
    desc: "Dance, Battle of Bands, Fashion Parade & Nukkad Natak.",
    gradient: "linear-gradient(180deg, #ffe4e6 0%, #fb7185 46%, #881337 100%)",
    pinColor: "#e11d48",
    metaClass: "text-[#4c0519]/85",
    arrowInkClass: "text-[#4c0519]",
    ringClass: "focus-visible:ring-[#e11d48]",
    icon: Music,
    href: "/events/fests/rhythms",
  },
] as const;

const FEST_THEMES = {
  vectors: {
    pin: "#10b981",
    highlight: "rgba(16, 185, 129, 0.26)",
    baseBg:
      "linear-gradient(180deg, #f7f7f5 0px, #f4f7f5 250px, #d1fae5 420px, #022c22 790px, #021a14 100%)",
    domePool:
      "radial-gradient(ellipse 68% 66% at 50% 100%, rgba(1, 14, 10, 0.92) 0%, rgba(2, 26, 20, 0.68) 44%, rgba(4, 46, 34, 0.28) 74%, transparent 100%)",
    domeCover:
      "linear-gradient(180deg, rgba(2, 44, 34, 0) 0px, rgba(2, 44, 34, 0) 640px, #022c22 790px, #021a14 100%)",
    domeRadial:
      "radial-gradient(ellipse 135% 490px at 50% 790px, #011712 0%, #022c22 24%, #064e3b 40%, #065f46 55%, #047857 66%, #059669 74%, #10b981 82%, #34d399 88%, #6ee7b7 92%, #d1fae5 96%, rgba(209, 250, 229, 0.35) 98.5%, rgba(247, 247, 245, 0) 100%)",
    domeEdge:
      "linear-gradient(180deg, rgba(247, 247, 245, 0) 0px, rgba(247, 247, 245, 0) 420px, #065f46 670px, #022c22 790px, #021a14 100%)",
    headerInk: "text-[#06241b]",
    headerSub: "text-[#1f4539]",
    headerMeta: "text-[#1f4539]/85",
    headerBorder: "border-[#06241b]/[0.16]",
    badgeLight: "text-[#047857]",
    railBorder: "border-[#06241b]/[0.07]",
    headingHover: "group-hover:text-[#a7f3d0]",
    accentBg: "#059669",
    btnHover: "group-hover/btn:bg-[#059669]",
    iconHover: "hover:bg-[#059669]",
    ring: "focus-visible:ring-[#10b981]",
    metaAccent: "text-[#6ee7b7]",
    bodyText: "text-[#ecfdf5]/88",
    metaText: "text-[#d1fae5]/85",
    cardBg: "bg-[#022c22]/55",
    modalBg: "bg-[#021a14]",
  },
  kurukshetra: {
    pin: "#f59e0b",
    highlight: "rgba(245, 158, 11, 0.26)",
    baseBg:
      "linear-gradient(180deg, #f7f7f5 0px, #f7f5ef 250px, #fef3c7 420px, #451a03 790px, #210d02 100%)",
    domePool:
      "radial-gradient(ellipse 68% 66% at 50% 100%, rgba(20, 8, 1, 0.92) 0%, rgba(33, 13, 2, 0.68) 44%, rgba(69, 26, 3, 0.28) 74%, transparent 100%)",
    domeCover:
      "linear-gradient(180deg, rgba(69, 26, 3, 0) 0px, rgba(69, 26, 3, 0) 640px, #451a03 790px, #210d02 100%)",
    domeRadial:
      "radial-gradient(ellipse 135% 490px at 50% 790px, #240c02 0%, #451a03 24%, #78350f 40%, #92400e 55%, #b45309 66%, #d97706 74%, #f59e0b 82%, #fbbf24 88%, #fcd34d 92%, #fef3c7 96%, rgba(254, 243, 199, 0.35) 98.5%, rgba(247, 247, 245, 0) 100%)",
    domeEdge:
      "linear-gradient(180deg, rgba(247, 247, 245, 0) 0px, rgba(247, 247, 245, 0) 420px, #92400e 670px, #451a03 790px, #210d02 100%)",
    headerInk: "text-[#2d1203]",
    headerSub: "text-[#5a3114]",
    headerMeta: "text-[#5a3114]/85",
    headerBorder: "border-[#2d1203]/[0.16]",
    badgeLight: "text-[#b45309]",
    railBorder: "border-[#2d1203]/[0.07]",
    headingHover: "group-hover:text-[#fde68a]",
    accentBg: "#d97706",
    btnHover: "group-hover/btn:bg-[#d97706]",
    iconHover: "hover:bg-[#d97706]",
    ring: "focus-visible:ring-[#f59e0b]",
    metaAccent: "text-[#fcd34d]",
    bodyText: "text-[#fffbeb]/88",
    metaText: "text-[#fef3c7]/85",
    cardBg: "bg-[#451a03]/55",
    modalBg: "bg-[#210d02]",
  },
  rhythms: {
    pin: "#e11d48",
    highlight: "rgba(225, 29, 72, 0.24)",
    baseBg:
      "linear-gradient(180deg, #f7f7f5 0px, #f7f3f4 250px, #ffe4e6 420px, #4c0519 790px, #24030d 100%)",
    domePool:
      "radial-gradient(ellipse 68% 66% at 50% 100%, rgba(22, 2, 8, 0.92) 0%, rgba(36, 3, 13, 0.68) 44%, rgba(76, 5, 25, 0.28) 74%, transparent 100%)",
    domeCover:
      "linear-gradient(180deg, rgba(76, 5, 25, 0) 0px, rgba(76, 5, 25, 0) 640px, #4c0519 790px, #24030d 100%)",
    domeRadial:
      "radial-gradient(ellipse 135% 490px at 50% 790px, #24020b 0%, #4c0519 24%, #881337 40%, #9f1239 55%, #be123c 66%, #e11d48 74%, #f43f5e 82%, #fb7185 88%, #fda4af 92%, #ffe4e6 96%, rgba(255, 228, 230, 0.35) 98.5%, rgba(247, 247, 245, 0) 100%)",
    domeEdge:
      "linear-gradient(180deg, rgba(247, 247, 245, 0) 0px, rgba(247, 247, 245, 0) 420px, #9f1239 670px, #4c0519 790px, #24030d 100%)",
    headerInk: "text-[#320613]",
    headerSub: "text-[#5c2234]",
    headerMeta: "text-[#5c2234]/85",
    headerBorder: "border-[#320613]/[0.16]",
    badgeLight: "text-[#be123c]",
    railBorder: "border-[#320613]/[0.07]",
    headingHover: "group-hover:text-[#fecdd3]",
    accentBg: "#e11d48",
    btnHover: "group-hover/btn:bg-[#e11d48]",
    iconHover: "hover:bg-[#e11d48]",
    ring: "focus-visible:ring-[#e11d48]",
    metaAccent: "text-[#fda4af]",
    bodyText: "text-[#fff1f2]/88",
    metaText: "text-[#ffe4e6]/85",
    cardBg: "bg-[#4c0519]/55",
    modalBg: "bg-[#24030d]",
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
  const otherFests = useMemo(
    () => FLAGSHIP_FEST_CARDS.filter((f) => f.id !== config.festId),
    [config.festId]
  );

  const openLightbox = (images: string[], index: number, title: string) => {
    const clean = images.filter(Boolean);
    if (clean.length === 0) return;
    setLightboxState({ images: clean, index, title });
  };

  return (
    <div
      className="relative w-full min-h-dvh flex flex-col overflow-x-clip bg-[#f7f7f5] pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] md:pt-32 pb-0 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-7"
      style={{ backgroundImage: theme.baseBg }}
    >
      {/* Blurred White-to-Fest-Hue Half-Radial Dome (zero blue) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div
          className="half-radial absolute -inset-x-[12%] top-0 -bottom-44 blur-[56px] md:blur-[72px]"
          style={{
            backgroundImage: [
              theme.domePool,
              theme.domeCover,
              theme.domeRadial,
              theme.domeEdge,
            ].join(", "),
          }}
        />
      </div>

      <div className="relative z-10 flex-1 w-full max-w-[1440px] mx-auto">
        {/* Subtle Vertical Dotted Architectural Rails */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 inset-x-0 hidden lg:grid grid-cols-12 gap-x-8 z-0"
        >
          <div className={`col-start-4 col-span-6 border-l border-r border-dotted ${theme.railBorder}`} />
        </div>

        <div className="relative z-10">
          {/* Light Upper Heading Band */}
          <header
            data-theme="light"
            className={`pb-12 md:pb-16 border-b border-dotted ${theme.headerBorder} ${theme.headerInk}`}
          >
            <CopyReveal as="div">
              <Link
                href="/events"
                className={`inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[1.2px] ${theme.headerMeta} hover:opacity-70 transition-opacity mb-6 focus-visible:outline-none focus-visible:ring-2 ${theme.ring}`}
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
                  className={`font-sans font-normal tracking-[-0.04em] leading-[0.98] ${theme.headerInk} text-[clamp(2.25rem,6.2vw,4.5rem)]`}
                />
                <CopyReveal delay={0.12} className={`mt-4 text-[17px] md:text-[20px] ${theme.headerSub} max-w-3xl leading-[1.45]`}>
                  {config.description}
                </CopyReveal>
                <CopyReveal delay={0.16} className={`mt-4 font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] ${theme.headerMeta} tabular-nums`}>
                  <span className={`${theme.badgeLight} font-semibold`}>{config.badge}</span> · {config.participants}
                </CopyReveal>
              </div>

              <CopyReveal as="div" delay={0.18} className="shrink-0 max-w-full">
                <AcademicYearSelector
                  years={years}
                  selectedYear={effectiveYear}
                  onSelect={setManualYear}
                  theme="light"
                  accentColor={theme.pin}
                />
              </CopyReveal>
            </div>
          </header>

          {/* Lower Hue-Matched Dark Section */}
          <div data-theme="dark" className="text-white">
        {/* Sub-Events Asymmetric Section (Unboxed, matching /staff) */}
        <section
          className={`py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-y-10 lg:gap-x-8 ${
            gallery.length > 0 ? "border-b border-dotted border-white/25" : ""
          }`}
        >
          <CopyReveal as="div" className="lg:col-span-3">
            <h2 className="font-sans text-[22px] md:text-[26px] font-normal tracking-[-0.025em] text-white">
              Events &amp; Lineup
            </h2>
          </CopyReveal>

          <div className="lg:col-span-9">
            {allFestSubEvents.length === 0 ? (
              <div className={`py-16 border-t border-dotted border-white/25 font-mono text-xs ${theme.metaText}`}>
                {config.emptySubEventsMessage}
              </div>
            ) : subEvents.length === 0 ? (
              <FutureYearAnnouncement
                selectedYear={effectiveYear}
                latestPopulatedYear={latestPopulatedYear}
                itemLabel={`${config.title} sub-events`}
                onJumpToLatest={setManualYear}
                theme="dark"
                accentColor={theme.pin}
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
                          className={`relative w-full aspect-[16/10] ${theme.cardBg} overflow-hidden block cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${theme.ring}`}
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
                        <div className="relative w-full border-t border-dotted border-white/25 pt-4">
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
                          <p className={`font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] ${theme.metaText} mt-1`}>
                            {config.title} EVENT
                            {sub.organizer ? ` · ${sub.organizer}` : ""}
                          </p>
                          <p className={`mt-2.5 text-[14px] ${theme.bodyText} leading-relaxed line-clamp-3`}>
                            {sub.desc || sub.detailedInfo}
                          </p>
                          {(sub.winner || sub.runnerUp) && (
                            <p className={`mt-2.5 font-mono text-[10.5px] uppercase tracking-[1.1px] ${theme.metaText}`}>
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
                            <span className="h-[34px] px-4 bg-[#f3f3f3] group-hover/btn:bg-white transition-colors flex items-center font-mono text-[10.5px] font-semibold uppercase tracking-[1.3px] text-[#0a0a0a]">
                              READ INFO
                            </span>
                            <span
                              className="w-[34px] h-[34px] transition-opacity group-hover/btn:opacity-90 flex items-center justify-center text-white shrink-0"
                              style={{ backgroundColor: theme.accentBg }}
                            >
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
              <p className={`mt-2 font-mono text-[10.5px] uppercase tracking-[1.2px] ${theme.metaText}`}>
                Swipe, drag, or click to explore
              </p>
            </CopyReveal>

            <div className="lg:col-span-9 min-w-0">
              <KineticGalleryCarousel
                images={gallery}
                title={config.title}
                accentColor={theme.pin}
                cardBgClass={theme.cardBg}
                onImageClick={(idx) => openLightbox(gallery, idx, `${config.title} Gallery`)}
              />
            </div>
          </section>
        )}

        {/* Closing Scroll-Scrubbed Statement */}
        <div
          className={`pt-8 pb-12 md:pb-14 ${
            gallery.length > 0 ? "border-t border-dotted border-white/25" : ""
          }`}
        >
          <ScrollTextReveal tone="dark" text={CLOSING_LINE_BY_FEST[config.festId]} />
        </div>

        {/* Redirect Cards to the Other Two Flagship Fests */}
        <section
          aria-label="Other Flagship Fests"
          className="py-12 md:py-16 border-t border-dotted border-white/25 grid grid-cols-1 lg:grid-cols-12 gap-y-8 lg:gap-x-8"
        >
          <CopyReveal as="div" className="lg:col-span-3">
            <h2 className="font-sans text-[22px] md:text-[26px] font-normal tracking-[-0.025em] text-white">
              More Flagship Fests
            </h2>
            <p className={`mt-2 text-[14px] ${theme.bodyText} leading-relaxed`}>
              Explore the other two annual flagship festivals at ACPCE.
            </p>
          </CopyReveal>

          <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {otherFests.map((fest, idx) => {
              const Icon = fest.icon;
              return (
                <CopyReveal as="div" delay={idx * 0.06} key={fest.id} className="h-full">
                  <Link
                    href={fest.href}
                    aria-label={`Explore ${fest.title}`}
                    className={`relative group h-full min-h-[168px] p-5 overflow-hidden flex flex-col justify-between gap-6 focus-visible:outline-none focus-visible:ring-2 ${fest.ringClass}`}
                    style={{ background: fest.gradient }}
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-0"
                      style={{
                        backgroundImage: [
                          "linear-gradient(180deg, rgba(0,0,0,0) 32%, rgba(0,0,0,0.34) 100%)",
                          "linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px)",
                          "linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)",
                        ].join(", "),
                        backgroundSize: "100% 100%, 16% 24%, 16% 24%",
                      }}
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] z-20"
                      style={{ backgroundColor: fest.pinColor }}
                    />

                    <div className="relative z-10 flex items-center justify-between gap-3">
                      <span
                        className={`font-mono text-[10.5px] font-semibold uppercase tracking-[1.2px] ${fest.metaClass}`}
                      >
                        {fest.index} · {fest.subtitle}
                      </span>
                      <Icon
                        className={`w-4 h-4 ${fest.metaClass} group-hover:scale-110 transition-transform shrink-0`}
                        aria-hidden="true"
                      />
                    </div>

                    <div className="relative z-10 flex items-end justify-between gap-4">
                      <div className="min-w-0">
                        <h3 className="font-sans text-[23px] font-medium tracking-[-0.03em] leading-none text-white">
                          {fest.title}
                        </h3>
                        <p className="mt-2 text-[13px] text-white/92 leading-snug">
                          {fest.desc}
                        </p>
                      </div>

                      <span
                        aria-hidden="true"
                        className={`w-[34px] h-[34px] bg-white ${fest.arrowInkClass} flex items-center justify-center shrink-0 overflow-hidden transition-transform duration-300 group-hover:scale-105`}
                      >
                        <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </Link>
                </CopyReveal>
              );
            })}
          </div>
        </section>
          </div>
        </div>
      </div>

      {/* Sub-Event Detail Modal */}
      {selectedSubEvent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedSubEvent.title}
          data-lenis-prevent
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedSubEvent(null);
          }}
          className="fixed inset-0 z-[2000] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            ref={modalRef}
            tabIndex={-1}
            data-lenis-prevent
            className={`relative max-w-2xl w-full p-6 md:p-8 ${theme.modalBg} border-t border-dotted border-white/30 space-y-6 my-8 max-h-[88dvh] overflow-y-auto overscroll-contain modal-scroll focus:outline-none`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px]"
              style={{ backgroundColor: theme.pin }}
            />

            <div className="flex items-start justify-between gap-4 border-b border-dotted border-white/[0.16] pb-4">
              <div className="space-y-1.5">
                <p className={`font-mono text-[10.5px] uppercase tracking-[1.2px] ${theme.metaText}`}>
                  {config.title}
                </p>
                <h2 className="text-[22px] md:text-[26px] font-normal tracking-[-0.025em] font-sans text-white">
                  {selectedSubEvent.title}
                </h2>
                {selectedSubEvent.organizer && (
                  <p className={`text-[10.5px] font-mono uppercase tracking-[1.2px] ${theme.metaText}`}>
                    Organized by {selectedSubEvent.organizer}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedSubEvent(null)}
                className={`w-[34px] h-[34px] bg-white/[0.12] ${theme.iconHover} text-white transition-colors flex items-center justify-center cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 ${theme.ring}`}
                aria-label="Close sub-event details"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <p className={`text-[15px] ${theme.bodyText} leading-relaxed whitespace-pre-wrap`}>
              {selectedSubEvent.detailedInfo || selectedSubEvent.desc}
            </p>

            {(selectedSubEvent.winner || selectedSubEvent.runnerUp) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-dotted border-white/[0.14] font-mono text-[11px] uppercase tracking-[1.1px]">
                <div>
                  <div className={`${theme.metaText} text-[10px] mb-1`}>WINNER</div>
                  <div className="text-white font-medium">{selectedSubEvent.winner || "TBD"}</div>
                </div>
                <div>
                  <div className={`${theme.metaText} text-[10px] mb-1`}>RUNNER-UP</div>
                  <div className={`${theme.bodyText} font-medium`}>
                    {selectedSubEvent.runnerUp || "TBD"}
                  </div>
                </div>
              </div>
            )}

            {selectedSubEvent.eventGallery && selectedSubEvent.eventGallery.length > 0 && (
              <div className="space-y-3">
                <div className={`font-mono text-[10.5px] uppercase tracking-[1.2px] ${theme.metaText}`}>
                  EVENT SNAPSHOTS
                </div>
                <KineticGalleryCarousel
                  images={selectedSubEvent.eventGallery}
                  title={selectedSubEvent.title}
                  accentColor={theme.pin}
                  cardBgClass={theme.cardBg}
                  size="compact"
                  onImageClick={(idx) =>
                    openLightbox(selectedSubEvent.eventGallery, idx, selectedSubEvent.title)
                  }
                />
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
