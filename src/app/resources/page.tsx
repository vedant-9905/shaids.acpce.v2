"use client";

import { useDeferredValue, useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, Download, ExternalLink, FileText, Layers, Map, Search } from "lucide-react";
import TextReveal from "@/components/TextReveal";
import { useContent, type ResourceItem } from "@/context/content-context";
import { isSupabaseConfigured } from "@/lib/supabase";
import { sanitizeSafeUrl } from "@/lib/utils";

const DEFAULT_RESOURCES: ResourceItem[] = [
  {
    id: "res-1",
    title: "Deep Learning & Neural Networks Lab Manual",
    description:
      "Official PyTorch and TensorFlow lab exercises covering CNNs, RNNs, and Transformers.",
    category: "Lab Manuals",
    link: "https://github.com",
    author: "Prof. Shilpali Bansu",
    tags: ["PyTorch", "TensorFlow", "Deep Learning"],
  },
  {
    id: "res-2",
    title: "Full-Stack AI Engineer Roadmap 2026",
    description:
      "Step-by-step learning path from Python & SQL fundamentals to MLOps, LLM fine-tuning, and vector databases.",
    category: "Roadmaps",
    link: "https://roadmap.sh/ai-data-scientist",
    author: "SHAIDS Core Team",
    tags: ["MLOps", "LLMs", "Roadmap"],
  },
  {
    id: "res-3",
    title: "Data Structures & Algorithms in Python",
    description:
      "Comprehensive notes, time complexity charts, and interview preparation questions.",
    category: "Notes",
    link: "https://github.com",
    author: "Mihir Gosavi",
    tags: ["Python", "DSA", "Notes"],
  },
  {
    id: "res-4",
    title: "Computer Vision with OpenCV & YOLOv8",
    description:
      "Real-time object tracking, image segmentation, and edge device deployment scripts.",
    category: "Code Repositories",
    link: "https://github.com",
    author: "ACPCE AI Lab",
    tags: ["YOLOv8", "OpenCV", "Vision"],
  },
];

const CATEGORIES = [
  "All",
  "Notes",
  "Syllabus",
  "Question Papers",
  "Lab Manuals",
  "Tutorial Video",
  "Roadmaps",
  "Code Repositories",
];

function getResourceIcon(category: string) {
  const lower = category.toLowerCase();
  if (lower.includes("roadmap")) return Map;
  if (lower.includes("manual") || lower.includes("paper")) return BookOpen;
  if (lower.includes("note")) return Layers;
  return FileText;
}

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
      className="w-full min-h-dvh bg-[#02040a] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] md:pt-32 pb-24 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-8"
      data-theme="dark"
    >
      <div className="layout-block max-w-7xl mx-auto">
        {/* Header Block */}
        <div className="mb-12 border-b border-[#262626] pb-10">
          <div className="mono-small text-[#0e76ff] font-bold mb-3 flex items-center gap-2">
            <span className="w-2 h-2 bg-[#0e76ff] animate-ping" />
            KNOWLEDGE BASE
          </div>
          <TextReveal
            text="Student Resources"
            as="h1"
            className="text-[clamp(2.15rem,8vw,4.5rem)] font-bold tracking-tighter leading-none mb-6 font-sans"
          />
          <p className="body-large text-[#a3a3a3] max-w-3xl font-medium leading-relaxed">
            Curated tools, lecture notes, lab manuals, and roadmaps to help you ace your exams and
            accelerate your build journey in AI &amp; DS.
          </p>

          {/* Search & Category Filter Controls */}
          <div className="flex flex-col md:flex-row gap-4 mt-8 pt-6 border-t border-white/10">
            <div className="relative flex-grow max-w-md">
              <Search className="w-4 h-4 text-[#a3a3a3] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search notes, manuals, or topics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#080d1a] border border-[#262626] text-white text-base sm:text-xs font-mono pl-10 pr-4 py-3 min-h-[44px] focus:outline-none focus:border-[#0e76ff]"
              />
            </div>

            <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-2 font-mono text-xs -mx-1 px-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 min-h-[42px] shrink-0 border transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-[#0e76ff] border-[#0e76ff] text-white font-bold"
                      : "bg-[#080d1a] border-[#262626] text-[#a3a3a3] hover:text-white"
                  }`}
                >
                  {cat.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Resources Grid */}
        {loading && !synced && activeResources.length === 0 ? (
          <div className="card-frosted p-10 border border-white/10 text-center font-mono text-xs text-[#a3a3a3]">
            Synchronizing Student Resources...
          </div>
        ) : filteredResources.length === 0 ? (
          <div className="card-frosted p-10 border border-white/10 text-center space-y-2">
            <h2 className="text-lg font-bold font-sans text-white">Knowledge Base Synchronizing</h2>
            <p className="text-xs font-mono text-[#a3a3a3] max-w-xl mx-auto">
              Curated notes, manuals, and academic roadmaps are currently being prepared for download.
              Check back shortly!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResources.map((res) => {
              const Icon = getResourceIcon(res.category);
              const safeLink = sanitizeSafeUrl(res.link);
              const isRelativeFile = Boolean(safeLink && safeLink.startsWith("/"));

              return (
                <div
                  key={res.id}
                  className="card-frosted p-6 border border-white/10 has-pin has-pin--light flex flex-col justify-between space-y-6"
                >
                  <div>
                    <div className="flex justify-between items-start gap-2 mb-4">
                      <span className="mono-small bg-[#0e76ff]/20 text-[#0e76ff] border border-[#0e76ff]/30 px-2.5 py-0.5 text-[10px] font-bold uppercase inline-flex items-center gap-1.5">
                        <Icon className="w-3 h-3" />
                        {res.category}
                      </span>
                      {res.author && (
                        <span className="text-[11px] font-mono text-[#a3a3a3]">
                          Shared by: {res.author}
                        </span>
                      )}
                    </div>

                    <Link
                      href={`/resources/${res.id}`}
                      className="hover:text-[#0e76ff] transition-colors block"
                    >
                      <h2 className="text-xl font-bold font-sans text-white mb-2">{res.title}</h2>
                    </Link>
                    <p className="text-xs text-[#a3a3a3] leading-relaxed mb-4">
                      {res.description}
                    </p>

                    {res.tags && res.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {res.tags.map((t, idx) => (
                          <span
                            key={`${t}-${idx}`}
                            className="mono-small text-[10px] text-[#a3a3a3] bg-[#080d1a] px-2 py-0.5 border border-[#262626]"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#262626] flex items-center justify-between gap-2 font-mono text-xs">
                    <Link
                      href={`/resources/${res.id}`}
                      className="text-[#a3a3a3] hover:text-white transition-colors"
                    >
                      DETAILS
                    </Link>
                    {safeLink ? (
                      <a
                        href={safeLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#0e76ff] font-bold flex items-center gap-1 hover:underline"
                      >
                        {isRelativeFile ? (
                          <>
                            DOWNLOAD FILE <Download className="w-3.5 h-3.5" />
                          </>
                        ) : (
                          <>
                            OPEN RESOURCE <ExternalLink className="w-3.5 h-3.5" />
                          </>
                        )}
                      </a>
                    ) : (
                      <span className="text-[#a3a3a3]/60 cursor-not-allowed">LINK UNAVAILABLE</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
