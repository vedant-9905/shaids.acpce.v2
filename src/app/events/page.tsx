"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Music, Sparkles, Trophy } from "lucide-react";
import { AcademicYearSelector, FutureYearAnnouncement } from "@/components/AcademicYearSelector";
import FilterStrip from "@/components/FilterStrip";
import CopyReveal from "@/components/CopyReveal";
import ScrollTextReveal from "@/components/ScrollTextReveal";
import TextReveal from "@/components/TextReveal";
import { isEventCompleted, useContent } from "@/context/content-context";
import { useCurrentAcademicYear } from "@/lib/use-academic-year";
import {
  buildCommitteeYears,
  formatDisplayDate,
  normalizeAcademicYear,
  resolveDefaultAcademicYear,
  resolveLatestPopulatedAcademicYear,
  sanitizeSafeUrl,
} from "@/lib/utils";

const CATEGORIES = [
  { id: "All", label: "ALL EVENTS" },
  { id: "Technical Event", label: "TECHNICAL" },
  { id: "Non-Technical Event", label: "NON-TECHNICAL" },
  { id: "Cultural", label: "CULTURAL" },
  { id: "Industrial Visit", label: "INDUSTRIAL VISITS" },
] as const;

const FLAGSHIP_FESTS = [
  {
    index: "01",
    title: "VECTORS 2026",
    subtitle: "TECHNICAL FEST",
    category: "Technical Event",
    desc: "AI Hackathons, CodeSprint, Project Expo & Tech Papers.",
    gradient: "linear-gradient(180deg, #d1fae5 0%, #34d399 46%, #065f46 100%)",
    pinColor: "#10b981",
    accentBg: "#059669",
    metaClass: "text-[#022c22]/85",
    titleHoverClass: "group-hover:text-[#a7f3d0]",
    ringClass: "focus-visible:ring-[#10b981]",
    icon: Sparkles,
    href: "/events/fests/vectors",
  },
  {
    index: "02",
    title: "KURUKSHETRA 2026",
    subtitle: "SPORTS FEST",
    category: "Non-Technical Event",
    desc: "Cricket, Football, Turf Leagues & Track Events.",
    gradient: "linear-gradient(180deg, #fef3c7 0%, #f5b942 46%, #92400e 100%)",
    pinColor: "#f59e0b",
    accentBg: "#d97706",
    metaClass: "text-[#451a03]/85",
    titleHoverClass: "group-hover:text-[#fde68a]",
    ringClass: "focus-visible:ring-[#f59e0b]",
    icon: Trophy,
    href: "/events/fests/kurukshetra",
  },
  {
    index: "03",
    title: "RHYTHMS 2026",
    subtitle: "CULTURAL FEST",
    category: "Cultural",
    desc: "Dance, Battle of Bands, Fashion Parade & Nukkad Natak.",
    gradient: "linear-gradient(180deg, #ffe4e6 0%, #fb7185 46%, #881337 100%)",
    pinColor: "#e11d48",
    accentBg: "#e11d48",
    metaClass: "text-[#4c0519]/85",
    titleHoverClass: "group-hover:text-[#fecdd3]",
    ringClass: "focus-visible:ring-[#e11d48]",
    icon: Music,
    href: "/events/fests/rhythms",
  },
];

export default function EventsPage() {
  const { events } = useContent();
  const currentYear = useCurrentAcademicYear();
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [manualYear, setManualYear] = useState<string | null>(null);

  const years = useMemo(
    () => buildCommitteeYears(currentYear, events.map((e) => e.academicYear)),
    [currentYear, events]
  );
  const latestPopulatedYear = useMemo(
    () => resolveLatestPopulatedAcademicYear(events, currentYear),
    [events, currentYear]
  );
  const effectiveYear = useMemo(
    () => manualYear ?? resolveDefaultAcademicYear(events, currentYear),
    [manualYear, events, currentYear]
  );

  const yearFilteredEvents = useMemo(
    () => events.filter((e) => normalizeAcademicYear(e.academicYear) === effectiveYear),
    [events, effectiveYear]
  );

  const filteredEvents = useMemo(
    () =>
      yearFilteredEvents.filter((e) => {
        if (selectedCategory === "All") return true;
        if (selectedCategory === "Technical Event") {
          return (
            e.category === "Technical Event" ||
            (!e.category &&
              (e.type === "Workshop" ||
                e.type === "Seminar" ||
                e.type === "Hackathon" ||
                e.type === "Bootcamp" ||
                e.type === "Guest Lecture" ||
                !e.type))
          );
        }
        if (selectedCategory === "Non-Technical Event") {
          return e.category === "Non-Technical Event";
        }
        if (selectedCategory === "Cultural") {
          return e.category === "Cultural" || e.type === "Cultural";
        }
        if (selectedCategory === "Industrial Visit") {
          return e.category === "Industrial Visit" || e.type === "Industrial Visit";
        }
        return true;
      }),
    [yearFilteredEvents, selectedCategory]
  );

  const { upcomingEvents, pastEvents } = useMemo(() => {
    const upcoming: typeof filteredEvents = [];
    const past: typeof filteredEvents = [];
    for (const ev of filteredEvents) {
      if (isEventCompleted(ev)) {
        past.push(ev);
      } else {
        upcoming.push(ev);
      }
    }
    return { upcomingEvents: upcoming, pastEvents: past };
  }, [filteredEvents]);

  return (
    <div
      className="relative w-full min-h-dvh flex flex-col overflow-x-clip bg-[#f7f7f5] pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] md:pt-32 pb-0 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-7"
      style={{
        backgroundImage: "linear-gradient(180deg, #f7f7f5 0%, #f3f3f3 22%, #eaf0f6 44%, #0a234e 88%, #0a234e 100%)",
      }}
    >
      {/* Ultra-Smooth Blurred Half-Radial Dome Using Exact Repo Footer & Light-Gradient Palette */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div
          className="half-radial absolute -inset-x-[12%] top-[135px] md:top-[175px] -bottom-44 blur-[64px] md:blur-[84px]"
          style={{
            backgroundImage: [
              // Wider, taller centered dark pool sweeping cleanly behind Upcoming & Live
              "radial-gradient(ellipse 68% 66% at 50% 100%, rgba(1, 4, 12, 0.94) 0%, rgba(2, 8, 22, 0.68) 44%, rgba(4, 16, 40, 0.28) 74%, transparent 100%)",
              // Larger dark sapphire/cobalt radius (0-68%) with tighter crisp VECTORS blue-to-white rim (zero grey)
              "radial-gradient(ellipse 106% 96% at 50% 96%, #071e46 0%, #0a234e 22%, #0e387a 36%, #124698 50%, #1b59b5 60%, #1e62ca 68%, #0e76ff 75%, #4a86d4 82%, #7cb2ef 88%, #dcebff 94%, rgba(220, 235, 255, 0.35) 98%, rgba(247, 247, 245, 0) 100%)",
            ].join(", "),
          }}
        />
      </div>

      <div className="relative z-10 flex-1 w-full max-w-[1440px] mx-auto">
        <div className="relative z-10">
          {/* Light Upper Section: Editorial Heading */}
          <div data-theme="light" className="text-[#0a1426]">
          {/* Top Editorial Heading Band */}
          <header className="pb-12 md:pb-16 border-b border-dotted border-[#0a1426]/[0.16]">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-5">
              <div>
                <TextReveal
                  text="Events & Fests"
                  as="h1"
                  highlightColor="rgba(14, 118, 255, 0.26)"
                  className="font-sans font-normal tracking-[-0.04em] leading-[0.98] text-[#0a1426] text-[clamp(2.25rem,6.2vw,4.5rem)]"
                />
                <CopyReveal delay={0.12} className="mt-4 text-[17px] md:text-[20px] text-[#35465e] max-w-3xl leading-[1.45]">
                  Workshops, hackathons, industrial visits, and annual flagship festivals across AI
                  &amp; Data Science at ACPCE.
                </CopyReveal>
              </div>

              <CopyReveal as="div" delay={0.12} className="shrink-0 max-w-full">
                <AcademicYearSelector
                  years={years}
                  selectedYear={effectiveYear}
                  onSelect={setManualYear}
                  theme="light"
                />
              </CopyReveal>
            </div>

            <CopyReveal as="div" delay={0.14} className="mt-8">
              <FilterStrip
                options={CATEGORIES}
                selectedId={selectedCategory}
                onSelect={setSelectedCategory}
                ariaLabel="Filter events by category"
                theme="light"
              />
            </CopyReveal>
          </header>
          </div>

          {/* 2-Column Content Split: Left Departmental Events | Right Vertical Flagship Fests Sidebar */}
          <div data-theme="dark" className="text-white">
            <div className="py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-y-14 lg:gap-x-10 items-start">
              {/* Left Main Column: Filtered Departmental Events */}
              <div className="lg:col-span-8 space-y-14 min-w-0">
                {events.length > 0 && yearFilteredEvents.length === 0 ? (
                  <section className="space-y-6">
                    <h2 className="font-sans text-[22px] md:text-[26px] font-normal tracking-[-0.025em] text-white">
                      Session Calendar
                    </h2>
                    <FutureYearAnnouncement
                      selectedYear={effectiveYear}
                      latestPopulatedYear={latestPopulatedYear}
                      itemLabel="events"
                      onJumpToLatest={setManualYear}
                      theme="dark"
                    />
                  </section>
                ) : (
                  <>
                    {/* Upcoming & Live */}
                    <section
                      className={`space-y-8 ${
                        pastEvents.length > 0 ? "pb-14 border-b border-dotted border-white/25" : ""
                      }`}
                    >
                      <h2 className="font-sans text-[22px] md:text-[26px] font-normal tracking-[-0.025em] text-white">
                        Upcoming &amp; Live
                      </h2>

                      {upcomingEvents.length === 0 ? (
                        <div className="py-14 border-t border-dotted border-white/25 font-mono text-xs text-[#eaf0f6]/90">
                          {filteredEvents.length === 0
                            ? `No events found in "${selectedCategory}" at this time.`
                            : `No upcoming events registered under "${selectedCategory}" for A.Y. ${effectiveYear}.`}
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-8">
                          {upcomingEvents.map((ev, idx) => {
                            const safeRegUrl = sanitizeSafeUrl(ev.registration_url);
                            return (
                              <CopyReveal as="div" delay={(idx % 2) * 0.05} key={ev.id} className="h-full">
                                <article
                                  className="relative h-full p-5 bg-white/[0.08] backdrop-blur-[8px] border-t border-dotted border-white/25 flex flex-col justify-between gap-5 group"
                                >
                                  <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute top-[-3px] left-0 w-[6px] h-[6px] bg-white"
                                  />

                                  <div>
                                    <div className="flex items-center justify-between gap-3 font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] text-[#eaf0f6]/90">
                                      <span>{ev.type || "TECHNICAL"}</span>
                                      <span className="tabular-nums">
                                        {formatDisplayDate(ev.date, ev.end_date)}
                                      </span>
                                    </div>

                                    <Link
                                      href={`/events/${ev.id}`}
                                      className="block mt-2.5 focus-visible:outline-none focus-visible:underline"
                                    >
                                      <h3 className="font-sans text-[19px] font-medium tracking-[-0.02em] leading-snug text-white group-hover:text-[#99c5ff] transition-colors">
                                        {ev.title}
                                      </h3>
                                    </Link>
                                    <p className="mt-2 text-[14px] text-[#eaf0f6]/90 leading-relaxed line-clamp-3">
                                      {ev.description}
                                    </p>
                                    <p className="mt-2.5 font-mono text-[10.5px] uppercase tracking-[1.2px] text-[#eaf0f6]/85 truncate">
                                      {ev.location}
                                    </p>
                                  </div>

                                  <div className="pt-1 mt-auto flex flex-wrap items-center gap-2">
                                    <Link
                                      href={`/events/${ev.id}`}
                                      className="ui-button primary allow-parent-hover has-icon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                    >
                                      <div className="content btn-primary theme-dark">
                                        <div className="btn-content">
                                          <span>DETAILS</span>
                                          <span>DETAILS</span>
                                        </div>
                                      </div>
                                      <div className="icon btn-accent shrink-0">
                                        <div className="btn-icon-roll">
                                          <span>
                                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                          </span>
                                          <span>
                                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                          </span>
                                        </div>
                                      </div>
                                    </Link>
                                    {ev.has_registration &&
                                      (safeRegUrl ? (
                                        <a
                                          href={safeRegUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="ui-button secondary allow-parent-hover has-icon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                        >
                                          <div className="content btn-secondary theme-dark !backdrop-blur-none">
                                            <div className="btn-content">
                                              <span>REGISTER</span>
                                              <span>REGISTER</span>
                                            </div>
                                          </div>
                                          <div className="icon btn-secondary theme-dark !backdrop-blur-none shrink-0">
                                            <div className="btn-icon-roll">
                                              <span>
                                                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                                              </span>
                                              <span>
                                                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                                              </span>
                                            </div>
                                          </div>
                                        </a>
                                      ) : null)}
                                  </div>
                                </article>
                              </CopyReveal>
                            );
                          })}
                        </div>
                      )}
                    </section>

                    {/* Past Highlights */}
                    {pastEvents.length > 0 && (
                      <section className="space-y-8">
                        <h2 className="font-sans text-[22px] md:text-[26px] font-normal tracking-[-0.025em] text-white">
                          Past Highlights
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-8">
                          {pastEvents.map((ev, idx) => (
                            <CopyReveal as="div" delay={(idx % 2) * 0.05} key={ev.id} className="h-full">
                              <article
                                className="relative h-full p-5 bg-white/[0.08] backdrop-blur-[8px] border-t border-dotted border-white/25 flex flex-col justify-between gap-5 group"
                              >
                                <div>
                                  <div className="flex items-center justify-between gap-3 font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] text-[#eaf0f6]/90">
                                    <span>COMPLETED</span>
                                    <span className="tabular-nums">
                                      {formatDisplayDate(ev.date, ev.end_date)}
                                    </span>
                                  </div>
                                  <Link
                                    href={`/events/${ev.id}`}
                                    className="block mt-2.5 focus-visible:outline-none focus-visible:underline"
                                  >
                                    <h3 className="font-sans text-[19px] font-medium tracking-[-0.02em] leading-snug text-white group-hover:text-[#99c5ff] transition-colors">
                                      {ev.title}
                                    </h3>
                                  </Link>
                                  <p className="mt-2 text-[14px] text-[#eaf0f6]/90 leading-relaxed line-clamp-2">
                                    {ev.description}
                                  </p>
                                  <p className="mt-2.5 font-mono text-[10.5px] uppercase tracking-[1.2px] text-[#eaf0f6]/85 truncate">
                                    {ev.location}
                                  </p>
                                </div>

                                <div className="pt-1 mt-auto">
                                  <Link
                                    href={`/events/${ev.id}`}
                                    className="ui-button primary allow-parent-hover has-icon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                  >
                                    <div className="content btn-primary theme-dark">
                                      <div className="btn-content">
                                        <span>READ RECAP</span>
                                        <span>READ RECAP</span>
                                      </div>
                                    </div>
                                    <div className="icon btn-accent shrink-0">
                                      <div className="btn-icon-roll">
                                        <span>
                                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                        </span>
                                        <span>
                                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                        </span>
                                      </div>
                                    </div>
                                  </Link>
                                </div>
                              </article>
                            </CopyReveal>
                          ))}
                        </div>
                      </section>
                    )}
                  </>
                )}
              </div>

              {/* Right Sticky Vertical Sidebar: Flagship Fests (always shows all 3, unfiltered) */}
              <aside
                aria-label="Flagship Fests"
                className="lg:col-span-4 lg:sticky lg:top-28 lg:pl-8 lg:border-l lg:border-dotted lg:border-white/20 space-y-6"
              >
                <CopyReveal as="div">
                  <h2 className="font-sans text-[22px] md:text-[26px] font-normal tracking-[-0.025em] text-white">
                    Flagship Fests
                  </h2>
                </CopyReveal>

                <div className="flex flex-col gap-5">
                  {FLAGSHIP_FESTS.map((fest, idx) => {
                    const Icon = fest.icon;
                    return (
                      <CopyReveal as="div" delay={idx * 0.06} key={fest.title}>
                        <article className="relative group bg-white/[0.06] backdrop-blur-[10px] border-t border-dotted border-white/25 overflow-hidden flex flex-col">
                          <Link
                            href={fest.href}
                            aria-label={`Explore ${fest.title}`}
                            className={`relative w-full h-[108px] overflow-hidden flex flex-col justify-between p-4 focus-visible:outline-none focus-visible:ring-2 ${fest.ringClass}`}
                            style={{ background: fest.gradient }}
                          >
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 z-0"
                              style={{
                                backgroundImage:
                                  "linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)",
                                backgroundSize: "16% 32%",
                              }}
                            />
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] z-20"
                              style={{ backgroundColor: fest.pinColor }}
                            />
                            <div className="relative z-10 flex items-center justify-between">
                              <span
                                className={`font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] ${fest.metaClass}`}
                              >
                                {fest.index} · {fest.subtitle}
                              </span>
                              <Icon
                                className={`w-4 h-4 ${fest.metaClass} group-hover:scale-105 transition-transform`}
                                aria-hidden="true"
                              />
                            </div>
                            <span className="relative z-10 font-sans text-[24px] font-normal tracking-[-0.035em] leading-none text-white">
                              {fest.title.replace(" 2026", "")}
                            </span>
                          </Link>

                          <div className="p-4 flex items-end justify-between gap-4">
                            <div className="min-w-0">
                              <Link
                                href={fest.href}
                                className="block focus-visible:outline-none focus-visible:underline"
                              >
                                <h3
                                  className={`font-sans text-[17px] font-medium tracking-[-0.02em] leading-snug text-white ${fest.titleHoverClass} transition-colors`}
                                >
                                  {fest.title}
                                </h3>
                              </Link>
                              <p className="mt-1 text-[13px] text-[#eaf0f6]/88 leading-snug">
                                {fest.desc}
                              </p>
                            </div>

                            <Link
                              href={fest.href}
                              aria-label={`Open ${fest.title}`}
                              className={`ui-button primary allow-parent-hover shrink-0 focus-visible:outline-none focus-visible:ring-2 ${fest.ringClass}`}
                            >
                              <div
                                className="icon btn-accent shrink-0"
                                style={{ backgroundColor: fest.accentBg }}
                              >
                                <div className="btn-icon-roll">
                                  <span>
                                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                  </span>
                                  <span>
                                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                                  </span>
                                </div>
                              </div>
                            </Link>
                          </div>
                        </article>
                      </CopyReveal>
                    );
                  })}
                </div>
              </aside>
            </div>

        {/* Closing Scroll-Scrubbed Statement flowing directly into Footer (#0a234e) */}
        <div className="pt-8 pb-12 md:pb-16">
          <ScrollTextReveal
            tone="dark"
            text="From late-night hackathons and industry visits to competitive sports and cultural stages, every academic season brings the department together."
          />
        </div>
          </div>
        </div>
      </div>
    </div>
  );
}
