"use client";

import { useDeferredValue, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Download, Plus, Search } from "lucide-react";
import FilterStrip from "@/components/FilterStrip";
import PageAtmosphericBackdrop from "@/components/PageAtmosphericBackdrop";
import ScrollTextReveal from "@/components/ScrollTextReveal";
import CopyReveal from "@/components/CopyReveal";
import TextReveal from "@/components/TextReveal";
import { useContent } from "@/context/content-context";
import { DEFAULT_RESOURCES } from "@/lib/fallback-content";
import { isSupabaseConfigured } from "@/lib/supabase";
import { sanitizeSafeUrl } from "@/lib/utils";

const CATEGORIES = [
  { id: "All", label: "ALL" },
  { id: "Notes", label: "NOTES" },
  { id: "Syllabus", label: "SYLLABUS" },
  { id: "Question Papers", label: "QUESTION PAPERS" },
  { id: "Lab Manuals", label: "LAB MANUALS" },
  { id: "Tutorial Video", label: "TUTORIAL VIDEO" },
  { id: "Roadmaps", label: "ROADMAPS" },
  { id: "Code Repositories", label: "CODE REPOSITORIES" },
] as const;

export default function ResourcesPage() {
  const { resources, loading, synced } = useContent();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const deferredQuery = useDeferredValue(searchQuery);

  const activeResources = useMemo(
    () =>
      resources.length > 0
        ? resources
        : isSupabaseConfigured && synced
          ? []
          : DEFAULT_RESOURCES,
    [resources, synced]
  );

  const filteredResources = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return activeResources.filter((res) => {
      const matchesCategory = selectedCategory === "All" || res.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        res.title.toLowerCase().includes(q) ||
        res.description.toLowerCase().includes(q) ||
        (res.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [activeResources, selectedCategory, deferredQuery]);

  return (
    <div
      className="relative w-full min-h-dvh overflow-x-clip bg-[#000000] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] md:pt-32 pb-0 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-7"
      data-theme="dark"
    >
      <PageAtmosphericBackdrop />

      <div className="relative z-10 w-full max-w-[1440px] mx-auto">
        {/* Top Editorial Heading Band (Matches /staff exactly) */}
        <header className="pb-12 md:pb-16 border-b border-dotted border-white/[0.16]">
          <TextReveal
            text="Student Resources"
            as="h1"
            className="font-sans font-normal tracking-[-0.04em] leading-[0.98] text-white text-[clamp(2.25rem,6.2vw,4.5rem)]"
          />
          <CopyReveal delay={0.12} className="mt-4 text-[17px] md:text-[20px] text-[#b9cde6]/80 max-w-3xl leading-[1.45]">
            Curated tools, lecture notes, lab manuals, and roadmaps to help you ace exams and
            accelerate your build journey in AI &amp; Data Science.
          </CopyReveal>

          <CopyReveal as="div" delay={0.14} className="mt-8 flex flex-col xl:flex-row xl:items-center gap-3">
            <div className="relative w-full xl:max-w-xs shrink-0">
              <Search
                className="w-3.5 h-3.5 text-[#9aa9bc] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search student resources"
                placeholder="Search notes, manuals, topics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-[34px] bg-[rgba(238,238,240,0.08)] backdrop-blur-md text-white placeholder:text-white/45 text-base sm:text-[12px] font-mono tracking-[0.5px] pl-9 pr-3 focus:outline-none focus:ring-1 focus:ring-[#0e76ff]"
              />
            </div>

            <FilterStrip
              options={CATEGORIES}
              selectedId={selectedCategory}
              onSelect={setSelectedCategory}
              ariaLabel="Filter resources by category"
            />
          </CopyReveal>
        </header>

        {/* Asymmetric Unboxed Knowledge Base Grid (Matches /staff) */}
        <section className="py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-y-10 lg:gap-x-8">
          <CopyReveal as="div" className="lg:col-span-3">
            <h2 className="font-sans text-[22px] md:text-[26px] font-normal tracking-[-0.025em] text-white">
              Knowledge Base
            </h2>
          </CopyReveal>

          <div className="lg:col-span-9">
            {loading && !synced && activeResources.length === 0 ? (
              <div className="py-16 border-t border-dotted border-white/[0.14] font-mono text-xs text-[#94a3b8]">
                Synchronizing Student Resources...
              </div>
            ) : filteredResources.length === 0 ? (
              <div className="py-16 border-t border-dotted border-white/[0.14] font-mono text-xs text-[#94a3b8]">
                {activeResources.length === 0
                  ? "Knowledge Base Synchronizing"
                  : "No matching resources found"}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
                {filteredResources.map((res, idx) => {
                  const safeLink = sanitizeSafeUrl(res.link);
                  const isRelativeFile = Boolean(safeLink && safeLink.startsWith("/"));

                  return (
                    <CopyReveal as="div" delay={(idx % 3) * 0.05} key={res.id} className="h-full">
                    <article
                      className="relative h-full pt-5 border-t border-dotted border-white/[0.16] flex flex-col justify-between gap-5 group"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-[-3px] left-0 w-[6px] h-[6px] bg-[#0e76ff]"
                      />

                      <div>
                        <p className="font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] text-[#9aa9bc]">
                          {res.category}
                          {res.author ? ` · ${res.author}` : ""}
                        </p>

                        <Link
                          href={`/resources/${res.id}`}
                          className="block mt-2.5 focus-visible:outline-none focus-visible:underline"
                        >
                          <h3 className="font-sans text-[19px] font-medium tracking-[-0.02em] leading-snug text-white group-hover:text-[#9ec5ff] transition-colors">
                            {res.title}
                          </h3>
                        </Link>
                        <p className="mt-2 text-[14px] text-[#b9cde6]/75 leading-relaxed line-clamp-3">
                          {res.description}
                        </p>
                      </div>

                      <div className="pt-1 mt-auto flex flex-wrap items-center gap-[2px]">
                        <Link
                          href={`/resources/${res.id}`}
                          className="inline-flex items-center gap-[2px] min-h-[34px] group/btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                        >
                          <span className="h-[34px] px-4 bg-[#1a2029] group-hover/btn:bg-[#27303f] transition-colors flex items-center font-mono text-[10.5px] font-semibold uppercase tracking-[1.3px] text-white">
                            DETAILS
                          </span>
                          {!safeLink && (
                            <span className="w-[34px] h-[34px] bg-[#1a2029] group-hover/btn:bg-[#0e76ff] transition-colors flex items-center justify-center text-white shrink-0">
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            </span>
                          )}
                        </Link>

                        {safeLink && (
                          <a
                            href={safeLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-[2px] min-h-[34px] group/ext focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                          >
                            <span className="h-[34px] px-4 bg-[#1a2029] group-hover/ext:bg-[#27303f] transition-colors flex items-center font-mono text-[10.5px] font-semibold uppercase tracking-[1.3px] text-white">
                              {isRelativeFile ? "DOWNLOAD" : "OPEN"}
                            </span>
                            <span className="w-[34px] h-[34px] bg-[#1a2029] group-hover/ext:bg-[#0e76ff] transition-colors flex items-center justify-center text-white shrink-0">
                              {isRelativeFile ? (
                                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                              ) : (
                                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                            </span>
                          </a>
                        )}
                      </div>
                    </article>
                    </CopyReveal>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Closing Scroll-Scrubbed Statement flowing directly into Footer (#0a234e) */}
        <div className="pt-8 pb-4">
          <ScrollTextReveal
            tone="dark"
            text="Built by seniors, faculty, and alumni — every handbook, paper, and roadmap is organized to turn classroom theory into real engineering skill."
          />
        </div>
      </div>
    </div>
  );
}
