"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  ExternalLink,
  Filter,
  MapPin,
  Music,
  Sparkles,
  Trophy,
} from "lucide-react";
import { AcademicYearSelector, FutureYearAnnouncement } from "@/components/AcademicYearSelector";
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
  { id: "Technical Event", label: "TECHNICAL EVENTS" },
  { id: "Non-Technical Event", label: "NON-TECHNICAL EVENTS" },
  { id: "Industrial Visit", label: "INDUSTRIAL VISITS" },
] as const;

const FLAGSHIP_FESTS = [
  {
    title: "VECTORS 2026",
    subtitle: "TECHNICAL FEST",
    desc: "AI Hackathons, CodeSprint, Project Expo & Tech Papers.",
    badgeBg: "bg-[#0e76ff] text-white",
    icon: Sparkles,
    href: "/events/fests/vectors",
  },
  {
    title: "KURUKSHETRA 2026",
    subtitle: "SPORTS FEST",
    desc: "Cricket, Football, Turf Leagues & Track Events.",
    badgeBg: "bg-emerald-500 text-white",
    icon: Trophy,
    href: "/events/fests/kurukshetra",
  },
  {
    title: "RHYTHMS 2026",
    subtitle: "CULTURAL FEST",
    desc: "Dance, Battle of Bands, Fashion Parade & Nukkad Natak.",
    badgeBg: "bg-purple-500 text-white",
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
      className="w-full min-h-dvh bg-[#02040a] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] md:pt-32 pb-24 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-8"
      data-theme="dark"
    >
      <div className="layout-block max-w-7xl mx-auto">
        {/* Header Block */}
        <div className="mb-12 border-b border-[#262626] pb-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-4">
            <div>
              <div className="mono-small text-[#0e76ff] font-bold mb-3 flex items-center gap-2">
                <span className="w-2 h-2 bg-[#0e76ff] animate-ping" />
                DEPARTMENT EVENTS &amp; FESTIVAL HUB
              </div>
              <TextReveal
                text="Events, Workshops & Fests"
                as="h1"
                className="text-[clamp(2.15rem,8vw,4.5rem)] font-bold tracking-tighter leading-none font-sans"
              />
            </div>

            <AcademicYearSelector
              years={years}
              selectedYear={effectiveYear}
              onSelect={setManualYear}
            />
          </div>

          <p className="body-large text-[#a3a3a3] max-w-3xl font-medium leading-relaxed">
            Explore upcoming workshops, hackathons, industrial visits, and departmental fests.
          </p>

          {/* Filter Bar */}
          <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-2 mt-8 font-mono text-xs -mx-1 px-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 min-h-[42px] shrink-0 border transition-colors flex items-center gap-2 cursor-pointer ${
                  selectedCategory === cat.id
                    ? "bg-[#0e76ff] border-[#0e76ff] text-white font-bold"
                    : "bg-[#080d1a] border-[#262626] text-[#a3a3a3] hover:text-white"
                }`}
              >
                {cat.id !== "All" && <Filter className="w-3.5 h-3.5" />}
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-16">
            {events.length > 0 && yearFilteredEvents.length === 0 ? (
              <FutureYearAnnouncement
                selectedYear={effectiveYear}
                latestPopulatedYear={latestPopulatedYear}
                itemLabel="events"
                onJumpToLatest={setManualYear}
              />
            ) : (
            <>
            {/* Upcoming & Live Events */}
            <div>
              <div className="mono-small text-[#0e76ff] font-bold mb-6 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#0e76ff]" />
                UPCOMING &amp; LIVE EVENTS ({upcomingEvents.length})
              </div>

              {upcomingEvents.length === 0 ? (
                <div className="card-frosted p-8 border border-white/10 text-center text-[#a3a3a3] font-mono text-xs">
                  {filteredEvents.length === 0
                    ? `No events found in "${selectedCategory}" at this time.`
                    : `No upcoming events registered under "${selectedCategory}" for A.Y. ${effectiveYear}.`}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {upcomingEvents.map((ev) => {
                    const safeRegUrl = sanitizeSafeUrl(ev.registration_url);
                    return (
                      <div
                        key={ev.id}
                        className="card-frosted p-6 border border-white/10 has-pin has-pin--light flex flex-col justify-between space-y-4"
                      >
                        <div>
                          <div className="flex justify-between items-start gap-2 mb-3">
                            <span className="mono-small bg-[#0e76ff] text-white px-2 py-0.5 text-[10px]">
                              {ev.type || "TECHNICAL"}
                            </span>
                            <span className="text-xs font-mono text-[#a3a3a3]">
                              {formatDisplayDate(ev.date, ev.end_date)}
                            </span>
                          </div>
                          <Link
                            href={`/events/${ev.id}`}
                            className="hover:text-[#0e76ff] transition-colors block"
                          >
                            <h2 className="text-xl font-bold font-sans text-white mb-2">
                              {ev.title}
                            </h2>
                          </Link>
                          <p className="text-xs text-[#a3a3a3] leading-relaxed line-clamp-3 mb-4">
                            {ev.description}
                          </p>
                        </div>

                        <div className="pt-4 border-t border-[#262626] flex items-center justify-between gap-3 font-mono text-xs">
                          <span className="text-[#a3a3a3] flex items-center gap-1 truncate">
                            <MapPin className="w-3.5 h-3.5 text-[#0e76ff] shrink-0" />
                            <span className="truncate">{ev.location}</span>
                          </span>
                          <div className="flex items-center gap-3 shrink-0">
                            <Link
                              href={`/events/${ev.id}`}
                              className="text-[#a3a3a3] hover:text-white transition-colors"
                            >
                              DETAILS
                            </Link>
                            {ev.has_registration && (
                              safeRegUrl ? (
                                <a
                                  href={safeRegUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[#0e76ff] font-bold flex items-center gap-1 hover:underline"
                                >
                                  REGISTER <ExternalLink className="w-3 h-3" />
                                </a>
                              ) : (
                                <Link
                                  href={`/events/${ev.id}`}
                                  className="text-[#0e76ff] font-bold hover:underline"
                                >
                                  REGISTER
                                </Link>
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Past Event Highlights */}
            {pastEvents.length > 0 && (
              <div>
                <div className="mono-small text-[#a3a3a3] font-bold mb-6 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#a3a3a3]" />
                  PAST EVENT HIGHLIGHTS ({pastEvents.length})
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {pastEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="card-frosted p-6 border border-white/10 opacity-85 flex flex-col justify-between space-y-4"
                    >
                      <div>
                        <div className="flex justify-between items-start gap-2 mb-3">
                          <span className="mono-small bg-[#262626] text-[#a3a3a3] px-2 py-0.5 text-[10px]">
                            COMPLETED
                          </span>
                          <span className="text-xs font-mono text-[#a3a3a3]">
                            {formatDisplayDate(ev.date, ev.end_date)}
                          </span>
                        </div>
                        <Link
                          href={`/events/${ev.id}`}
                          className="hover:text-[#0e76ff] transition-colors block"
                        >
                          <h2 className="text-lg font-bold font-sans text-white mb-2">
                            {ev.title}
                          </h2>
                        </Link>
                        <p className="text-xs text-[#a3a3a3] leading-relaxed line-clamp-2">
                          {ev.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#262626] text-xs font-mono text-[#a3a3a3] flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1 truncate">
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{ev.location}</span>
                        </span>
                        <Link
                          href={`/events/${ev.id}`}
                          className="text-[#0e76ff] hover:underline shrink-0"
                        >
                          DETAILS
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            </>
            )}
          </div>

          {/* Right Column: Flagship Fests Panel */}
          <div>
            <div className="sticky top-32 space-y-6">
              <div className="mono-small text-[#0e76ff] font-bold">ANNUAL FLAGSHIP FESTS</div>

              <div className="space-y-6">
                {FLAGSHIP_FESTS.map((fest) => {
                  const Icon = fest.icon;
                  return (
                    <Link key={fest.title} href={fest.href} className="block group">
                      <div className="card-frosted p-6 border border-white/10 has-pin has-pin--light space-y-3 group-hover:border-[#0e76ff]/50 transition-colors">
                        <div className="flex items-center justify-between">
                          <span className={`mono-small px-2.5 py-0.5 text-[10px] ${fest.badgeBg}`}>
                            {fest.subtitle}
                          </span>
                          <Icon className="w-5 h-5 text-[#0e76ff] group-hover:scale-110 transition-transform" />
                        </div>
                        <h3 className="text-2xl font-bold font-sans text-white group-hover:text-[#0e76ff] transition-colors">
                          {fest.title}
                        </h3>
                        <p className="text-xs text-[#a3a3a3] leading-relaxed">{fest.desc}</p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
