"use client";

import { use } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Compass,
  Download,
  ExternalLink,
  FileText,
  Share2,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import TextReveal from "@/components/TextReveal";
import { DetailLoadingState, DetailNotFoundState } from "@/components/DetailStateCards";
import { useContent } from "@/context/content-context";
import { DEFAULT_RESOURCES } from "@/lib/fallback-content";
import { isSupabaseConfigured } from "@/lib/supabase";
import { sanitizeSafeUrl } from "@/lib/utils";

function ResourceCategoryIcon({ category, className }: { category: string; className?: string }) {
  const lower = category.toLowerCase();
  if (lower.includes("roadmap")) return <Compass className={className} />;
  if (lower.includes("manual") || lower.includes("paper")) return <BookOpen className={className} />;
  if (lower.includes("tool") || lower.includes("code")) return <Wrench className={className} />;
  return <FileText className={className} />;
}

export default function ResourceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { resources, loading, synced } = useContent();

  const activeResources =
    resources.length > 0 ? resources : isSupabaseConfigured && synced ? [] : DEFAULT_RESOURCES;
  const resource = activeResources.find((r) => r.id === id);

  if (!resource && (loading || !synced)) {
    return <DetailLoadingState message="Loading resource details..." />;
  }

  if (!resource) {
    return (
      <DetailNotFoundState
        title="Resource Not Found"
        description="The requested study resource does not exist in the SHAIDS knowledge base."
        backHref="/resources"
        backLabel="BACK TO RESOURCES"
      />
    );
  }

  const safeLink = sanitizeSafeUrl(resource.link);
  const isRelativeFile = Boolean(safeLink && safeLink.startsWith("/"));

  const handleShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Resource link copied to clipboard!");
    } catch {
      toast.error("Could not copy link.");
    }
  };

  return (
    <div
      className="w-full min-h-dvh bg-[#02040a] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] md:pt-32 pb-24 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-8"
      data-theme="dark"
    >
      <div className="layout-block max-w-5xl mx-auto space-y-10">
        <Link
          href="/resources"
          className="inline-flex items-center gap-2 font-mono text-xs text-[#a3a3a3] hover:text-[#0e76ff] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> BACK TO RESOURCES
        </Link>

        {/* Header */}
        <div className="border-b border-[#262626] pb-8 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="mono-small bg-[#0e76ff]/20 text-[#0e76ff] border border-[#0e76ff]/30 px-3 py-1 text-[10px] font-bold inline-flex items-center gap-1.5">
              <ResourceCategoryIcon category={resource.category} className="w-3.5 h-3.5" />
              {resource.category}
            </span>
            <span className="mono-small border border-[#262626] bg-[#080d1a] text-[#a3a3a3] px-3 py-1 text-[10px]">
              {isRelativeFile ? "INTERNAL FILE" : "EXTERNAL RESOURCE"}
            </span>
          </div>

          <TextReveal
            text={resource.title}
            as="h1"
            className="text-3xl md:text-5xl font-bold tracking-tighter leading-tight font-sans"
          />

          {resource.author && (
            <p className="text-xs font-mono text-[#a3a3a3]">
              Curated by: <span className="text-white font-bold">{resource.author}</span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main Column */}
          <div className="lg:col-span-2 space-y-8">
            <div className="card-frosted p-6 md:p-8 border border-white/10 has-pin has-pin--light space-y-4">
              <h2 className="text-xl font-bold font-sans text-white">Overview</h2>
              <p className="text-sm text-[#a3a3a3] leading-relaxed whitespace-pre-wrap">
                {resource.description || "Curated academic resource from the SHAIDS Knowledge Base."}
              </p>

              {resource.tags && resource.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-3 border-t border-[#262626]">
                  {resource.tags.map((tag, idx) => (
                    <span
                      key={`${tag}-${idx}`}
                      className="mono-small text-[10px] text-[#a3a3a3] bg-[#080d1a] px-2.5 py-1 border border-[#262626]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {safeLink && (
              <div className="card-frosted p-6 border border-[#0e76ff]/30 bg-[#061122] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold font-sans text-white">
                    Verified Resource Link
                  </h3>
                  <p className="text-xs text-[#a3a3a3]">
                    {isRelativeFile
                      ? "Download the hosted academic document directly."
                      : "Open the external learning resource in a new tab."}
                  </p>
                </div>
                <a
                  href={safeLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 bg-[#0e76ff] text-white font-mono text-xs font-bold inline-flex items-center gap-2 hover:bg-[#0062df] shrink-0"
                >
                  {isRelativeFile ? (
                    <>
                      DOWNLOAD FILE <Download className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      OPEN LINK <ExternalLink className="w-4 h-4" />
                    </>
                  )}
                </a>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div>
            <div className="sticky top-32 card-frosted p-6 border border-white/10 has-pin has-pin--light space-y-4 font-mono text-xs">
              <div className="mono-small text-[#0e76ff] font-bold border-b border-[#262626] pb-3">
                RESOURCE ACTIONS
              </div>

              {safeLink ? (
                <a
                  href={safeLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 bg-[#0e76ff] text-white font-bold flex items-center justify-center gap-2 hover:bg-[#0062df] transition-colors"
                >
                  {isRelativeFile ? (
                    <>
                      ACCESS FILE <Download className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      VISIT SOURCE <ExternalLink className="w-4 h-4" />
                    </>
                  )}
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="w-full py-3 border border-[#262626] bg-[#080d1a] text-[#a3a3a3] font-bold cursor-not-allowed"
                >
                  SOURCE UNDER REVIEW
                </button>
              )}

              <button
                type="button"
                onClick={handleShareLink}
                className="w-full py-2.5 border border-[#262626] text-[#a3a3a3] hover:text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Share2 className="w-4 h-4" /> SHARE LINK
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
