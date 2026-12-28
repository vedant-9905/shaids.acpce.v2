"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Music, Plus, Sparkles, Trophy } from "lucide-react";
import { AcademicYearSelector, FutureYearAnnouncement } from "@/components/AcademicYearSelector";
import FilterStrip from "@/components/FilterStrip";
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
  { id: "Industrial Visit", label: "INDUSTRIAL VISITS" },
] as const;

const FLAGSHIP_FESTS = [
  {
    index: "01",
    title: "VECTORS 2026",
    subtitle: "TECHNICAL FEST",
    desc: "AI Hackathons, CodeSprint, Project Expo & Tech Papers.",
    tone: "blue-grid" as const,
    icon: Sparkles,
    href: "/events/fests/vectors",
  },
  {
    index: "02",
    title: "KURUKSHETRA 2026",
    subtitle: "SPORTS FEST",
    desc: "Cricket, Football, Turf Leagues & Track Events.",
    tone: "light-grid" as const,
    icon: Trophy,
    href: "/events/fests/kurukshetra",
  },
  {
    index: "03",
    title: "RHYTHMS 2026",
    subtitle: "CULTURAL FEST",
    desc: "Dance, Battle of Bands, Fashion Parade & Nukkad Natak.",
    tone: "blue-grid" as const,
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
            e.type === "Workshop" ||
            e.type === "Seminar" ||
            e.type === "Hackathon" ||
            !e.category
          );
        }
        if (selectedCategory === "Non-Technical Event") {
          return e.category === "Non-Technical Event" || e.type === "Cultural";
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
      data-theme="light"
      className="relative w-full min-h-dvh flex flex-col overflow-x-clip bg-[#f8fafc] text-[#0a1426] pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] md:pt-32 pb-0 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-7"
    >
      {/* Silky Blurred Ambient Light Canvas (matches Footer.tsx orb rendering) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {/* Crisp pure-white top radial dome behind Header & Events & Fests */}
        <div
          className="absolute inset-x-0 top-0 h-[560px]"
          style={{
            background:
              "radial-gradient(ellipse 110% 100% at 50% 0%, #ffffff 0%, rgba(255, 255, 255, 0.72) 55%, transparent 100%)",
          }}
        />
        {/* Soft cool sky-blue orb along upper-left edge */}
        <div
          className="absolute -top-24 -left-40 w-[56vw] h-[540px] rounded-full blur-[120px] opacity-55"
          style={{
            background: "radial-gradient(circle, #bdd8fa 0%, #d8e8fc 55%, transparent 100%)",
          }}
        />
        {/* Gentle pale-sky whisper orb along mid-right edge */}
        <div
          className="absolute top-[24%] -right-40 w-[50vw] h-[520px] rounded-full blur-[130px] opacity-40"
          style={{
            background: "radial-gradient(circle, #c4ddf9 0%, #dfecfc 55%, transparent 100%)",
          }}
        />

        {/* Long, smooth cobalt radial horizon fading into Footer (#0a234e) */}
        <div
          className="absolute inset-x-0 bottom-0 h-[340px] md:h-[420px]"
          style={{
            backgroundImage: [
              "linear-gradient(180deg, rgba(10, 35, 78, 0) 0%, rgba(182, 210, 246, 0.14) 24%, rgba(128, 174, 236, 0.34) 44%, rgba(62, 118, 200, 0.58) 64%, rgba(22, 62, 134, 0.84) 82%, rgba(11, 38, 84, 0.96) 94%, #0a234e 100%)",
            ].join(", "),
          }}
        >
          {/* Left curved sapphire aura mirroring Footer.tsx */}
          <div
            className="absolute -bottom-32 -left-24 w-[62vw] h-[280px] rounded-full blur-[110px] opacity-50"
            style={{
              background: "radial-gradient(circle, #2a6ad0 0%, #103d85 56%, transparent 100%)",
            }}
          />
          {/* Right curved sapphire aura mirroring Footer.tsx */}
          <div
            className="absolute -bottom-32 -right-24 w-[62vw] h-[280px] rounded-full blur-[110px] opacity-50"
            style={{
              background: "radial-gradient(circle, #2563c4 0%, #0e3a82 56%, transparent 100%)",
            }}
          />
          {/* Pixel-lock exact bottom edge to Footer.tsx (#0a234e) */}
          <div
            className="absolute inset-x-0 bottom-0 h-[72px]"
            style={{
              background: "linear-gradient(180deg, rgba(10, 35, 78, 0) 0%, #0a234e 100%)",
            }}
          />
        </div>
      </div>

      <div className="relative z-10 flex-1 w-full max-w-[1440px] mx-auto">
        {/* Subtle Vertical Dotted Architectural Rails */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 inset-x-0 hidden lg:grid grid-cols-12 gap-x-8 z-0"
        >
          <div className="col-start-4 col-span-6 border-l border-r border-dotted border-[#0a1426]/[0.08]" />
        </div>

        <div className="relative z-10">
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
                <p className="mt-4 text-[17px] md:text-[20px] text-[#35465e] max-w-3xl leading-[1.45]">
                  Workshops, hackathons, industrial visits, and annual flagship festivals across AI
                  &amp; Data Science at ACPCE.
                </p>
              </div>

              <AcademicYearSelector
                years={years}
                selectedYear={effectiveYear}
                onSelect={setManualYear}
                theme="light"
              />
            </div>

            <div className="mt-8">
              <FilterStrip
                options={CATEGORIES}
                selectedId={selectedCategory}
                onSelect={setSelectedCategory}
                ariaLabel="Filter events by category"
                theme="light"
              />
            </div>
          </header>

          {/* Flagship Fests: Left Rail + Unboxed Blueprint Tiles */}
          <section className="py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-y-10 lg:gap-x-8 border-b border-dotted border-[#0a1426]/[0.16]">
            <div className="lg:col-span-3">
              <h2 className="font-sans text-[22px] md:text-[26px] font-normal tracking-[-0.025em] text-[#0a1426]">
                Flagship Fests
              </h2>
              <p className="font-mono text-[13px] text-[#4a5d75] mt-1 tabular-nums">
                {FLAGSHIP_FESTS.length}
              </p>
            </div>

            <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-3 gap-x-5 gap-y-12">
              {FLAGSHIP_FESTS.map((fest) => {
                const Icon = fest.icon;
                const isBlue = fest.tone === "blue-grid";
                return (
                  <article key={fest.title} className="flex flex-col h-full group">
                    <Link
                      href={fest.href}
                      aria-label={`Explore ${fest.title}`}
                      className={`relative w-full aspect-[16/10] overflow-hidden flex flex-col justify-between p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff] ${
                        isBlue ? "" : "ring-1 ring-[#0a1426]/[0.08]"
                      }`}
                      style={
                        isBlue
                          ? {
                              background:
                                "linear-gradient(180deg, #dcebff 0%, #7cb2ef 46%, #0d449b 100%)",
                            }
                          : {
                              backgroundColor: "#f6f8fb",
                            }
                      }
                    >
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-0"
                        style={{
                          backgroundImage: isBlue
                            ? "linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)"
                            : "linear-gradient(to right, rgba(10,20,38,0.11) 1px, transparent 1px), linear-gradient(to bottom, rgba(10,20,38,0.11) 1px, transparent 1px)",
                          backgroundSize: "20% 20%",
                        }}
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] bg-[#0e76ff] z-20"
                      />
                      <div className="relative z-10 flex items-center justify-between">
                        <span
                          className={`font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] ${
                            isBlue ? "text-[#082454]/80" : "text-[#0a1426]/65"
                          }`}
                        >
                          {fest.index}
                        </span>
                        <Icon
                          className={`w-5 h-5 ${
                            isBlue ? "text-[#082454]/85" : "text-[#0a1426]/75"
                          } group-hover:scale-105 transition-transform`}
                          aria-hidden="true"
                        />
                      </div>
                      <span
                        className={`relative z-10 font-sans text-[28px] xl:text-[32px] font-normal tracking-[-0.04em] leading-none ${
                          isBlue ? "text-white" : "text-[#0a1426]"
                        }`}
                      >
                        {fest.title.replace(" 2026", "")}
                      </span>
                    </Link>

                    <div className="pt-4 flex flex-col flex-1 justify-between">
                      <div>
                        <Link
                          href={fest.href}
                          className="block focus-visible:outline-none focus-visible:underline"
                        >
                          <h3 className="font-sans text-[19px] font-medium tracking-[-0.02em] leading-snug text-[#0a1426] group-hover:text-[#0e76ff] transition-colors">
                            {fest.title}
                          </h3>
                        </Link>
                        <p className="font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] text-[#4a5d75] mt-1">
                          {fest.subtitle}
                        </p>
                        <p className="mt-2.5 text-[14px] text-[#2c3f58] leading-relaxed">
                          {fest.desc}
                        </p>
                      </div>

                      <div className="pt-5 mt-auto">
                        <Link
                          href={fest.href}
                          className="inline-flex items-center gap-[2px] min-h-[34px] group/btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                        >
                          <span className="h-[34px] px-4 bg-[#0a1426] group-hover/btn:bg-[#17253e] transition-colors flex items-center font-mono text-[10.5px] font-semibold uppercase tracking-[1.3px] text-white">
                            EXPLORE
                          </span>
                          <span className="w-[34px] h-[34px] bg-[#0a1426] group-hover/btn:bg-[#0e76ff] transition-colors flex items-center justify-center text-white shrink-0">
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </span>
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        {events.length > 0 && yearFilteredEvents.length === 0 ? (
          <section className="py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-y-10 lg:gap-x-8">
            <div className="lg:col-span-3">
              <h2 className="font-sans text-[22px] md:text-[26px] font-normal tracking-[-0.025em] text-[#0a1426]">
                Session Calendar
              </h2>
              <p className="font-mono text-[13px] text-[#4a5d75] mt-1 tabular-nums">0</p>
            </div>
            <div className="lg:col-span-9">
              <FutureYearAnnouncement
                selectedYear={effectiveYear}
                latestPopulatedYear={latestPopulatedYear}
                itemLabel="events"
                onJumpToLatest={setManualYear}
                theme="light"
              />
            </div>
          </section>
        ) : (
          <>
            {/* Upcoming & Live: Unboxed Dotted Blueprint List */}
            <section
              className={`py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-y-10 lg:gap-x-8 ${
                pastEvents.length > 0 ? "border-b border-dotted border-[#0a1426]/[0.16]" : ""
              }`}
            >
              <div className="lg:col-span-3">
                <h2 className="font-sans text-[22px] md:text-[26px] font-normal tracking-[-0.025em] text-[#0a1426]">
                  Upcoming &amp; Live
                </h2>
                <p className="font-mono text-[13px] text-[#4a5d75] mt-1 tabular-nums">
                  {upcomingEvents.length}
                </p>
              </div>

              <div className="lg:col-span-9">
                {upcomingEvents.length === 0 ? (
                  <div className="py-16 border-t border-dotted border-[#0a1426]/[0.16] font-mono text-xs text-[#4a5d75]">
                    {filteredEvents.length === 0
                      ? `No events found in "${selectedCategory}" at this time.`
                      : `No upcoming events registered under "${selectedCategory}" for A.Y. ${effectiveYear}.`}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-12">
                    {upcomingEvents.map((ev) => {
                      const safeRegUrl = sanitizeSafeUrl(ev.registration_url);
                      return (
                        <article
                          key={ev.id}
                          className="relative p-5 bg-white/45 backdrop-blur-[6px] border-t border-dotted border-[#0a1426]/[0.16] flex flex-col justify-between gap-5 group"
                        >
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute top-[-3px] left-0 w-[6px] h-[6px] bg-[#0e76ff]"
                          />

                          <div>
                            <div className="flex items-center justify-between gap-3 font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] text-[#4a5d75]">
                              <span>{ev.type || "TECHNICAL"}</span>
                              <span className="tabular-nums">
                                {formatDisplayDate(ev.date, ev.end_date)}
                              </span>
                            </div>

                            <Link
                              href={`/events/${ev.id}`}
                              className="block mt-2.5 focus-visible:outline-none focus-visible:underline"
                            >
                              <h3 className="font-sans text-[19px] font-medium tracking-[-0.02em] leading-snug text-[#0a1426] group-hover:text-[#0e76ff] transition-colors">
                                {ev.title}
                              </h3>
                            </Link>
                            <p className="mt-2 text-[14px] text-[#2c3f58] leading-relaxed line-clamp-3">
                              {ev.description}
                            </p>
                            <p className="mt-2.5 font-mono text-[10.5px] uppercase tracking-[1.2px] text-[#4a5d75] truncate">
                              {ev.location}
                            </p>
                          </div>

                          <div className="pt-1 mt-auto flex flex-wrap items-center gap-[2px]">
                            <Link
                              href={`/events/${ev.id}`}
                              className="inline-flex items-center gap-[2px] min-h-[34px] group/btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                            >
                              <span className="h-[34px] px-4 bg-[#0a1426] group-hover/btn:bg-[#17253e] transition-colors flex items-center font-mono text-[10.5px] font-semibold uppercase tracking-[1.3px] text-white">
                                DETAILS
                              </span>
                              <span className="w-[34px] h-[34px] bg-[#0a1426] group-hover/btn:bg-[#0e76ff] transition-colors flex items-center justify-center text-white shrink-0">
                                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                              </span>
                            </Link>
                            {ev.has_registration &&
                              (safeRegUrl ? (
                                <a
                                  href={safeRegUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-[2px] min-h-[34px] group/reg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                                >
                                  <span className="h-[34px] px-4 bg-[#0a1426] group-hover/reg:bg-[#17253e] transition-colors flex items-center font-mono text-[10.5px] font-semibold uppercase tracking-[1.3px] text-white">
                                    REGISTER
                                  </span>
                                  <span className="w-[34px] h-[34px] bg-[#0a1426] group-hover/reg:bg-[#0e76ff] transition-colors flex items-center justify-center text-white shrink-0">
                                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                                  </span>
                                </a>
                              ) : null)}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            {/* Past Highlights */}
            {pastEvents.length > 0 && (
              <section className="py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-y-10 lg:gap-x-8">
                <div className="lg:col-span-3">
                  <h2 className="font-sans text-[22px] md:text-[26px] font-normal tracking-[-0.025em] text-[#0a1426]">
                    Past Highlights
                  </h2>
                  <p className="font-mono text-[13px] text-[#4a5d75] mt-1 tabular-nums">
                    {pastEvents.length}
                  </p>
                </div>

                <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-12">
                  {pastEvents.map((ev) => (
                    <article
                      key={ev.id}
                      className="relative p-5 bg-white/45 backdrop-blur-[6px] border-t border-dotted border-[#0a1426]/[0.16] flex flex-col justify-between gap-5 group"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3 font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] text-[#4a5d75]">
                          <span>COMPLETED</span>
                          <span className="tabular-nums">
                            {formatDisplayDate(ev.date, ev.end_date)}
                          </span>
                        </div>
                        <Link
                          href={`/events/${ev.id}`}
                          className="block mt-2.5 focus-visible:outline-none focus-visible:underline"
                        >
                          <h3 className="font-sans text-[19px] font-medium tracking-[-0.02em] leading-snug text-[#0a1426] group-hover:text-[#0e76ff] transition-colors">
                            {ev.title}
                          </h3>
                        </Link>
                        <p className="mt-2 text-[14px] text-[#2c3f58] leading-relaxed line-clamp-2">
                          {ev.description}
                        </p>
                        <p className="mt-2.5 font-mono text-[10.5px] uppercase tracking-[1.2px] text-[#4a5d75] truncate">
                          {ev.location}
                        </p>
                      </div>

                      <div className="pt-1 mt-auto">
                        <Link
                          href={`/events/${ev.id}`}
                          className="inline-flex items-center gap-[2px] min-h-[34px] group/btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                        >
                          <span className="h-[34px] px-4 bg-[#0a1426] group-hover/btn:bg-[#17253e] transition-colors flex items-center font-mono text-[10.5px] font-semibold uppercase tracking-[1.3px] text-white">
                            READ RECAP
                          </span>
                          <span className="w-[34px] h-[34px] bg-[#0a1426] group-hover/btn:bg-[#0e76ff] transition-colors flex items-center justify-center text-white shrink-0">
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </span>
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {/* Closing Scroll-Scrubbed Statement sitting cleanly above silky cobalt footer horizon */}
        <div className="pt-8 pb-56 md:pb-72">
          <ScrollTextReveal
            tone="light"
            text="From late-night hackathons and industry visits to competitive sports and cultural stages, every academic season brings the department together."
          />
        </div>
        </div>
      </div>
    </div>
  );
}
