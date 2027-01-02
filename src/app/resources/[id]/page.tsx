"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Download, Share2 } from "lucide-react";
import { toast } from "sonner";
import PageAtmosphericBackdrop from "@/components/PageAtmosphericBackdrop";
import ScrollTextReveal from "@/components/ScrollTextReveal";
import { DetailLoadingState, DetailNotFoundState } from "@/components/DetailStateCards";
import { useContent } from "@/context/content-context";
import { DEFAULT_RESOURCES } from "@/lib/fallback-content";
import { isSupabaseConfigured } from "@/lib/supabase";
import { sanitizeSafeUrl } from "@/lib/utils";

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
      className="relative w-full min-h-dvh overflow-x-clip bg-[#000000] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] md:pt-32 pb-0 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-7"
      data-theme="dark"
    >
      <PageAtmosphericBackdrop />

      <div className="relative z-10 w-full max-w-[1440px] mx-auto">
        <header className="pb-12 md:pb-16 border-b border-dotted border-white/[0.16]">
          <Link
            href="/resources"
            className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[1.2px] text-[#8a98ab] hover:text-white transition-colors mb-6 focus-visible:outline-none focus-visible:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            BACK TO RESOURCES
          </Link>

          <h1
            className="font-sans font-normal tracking-[-0.04em] leading-[0.98] text-white max-w-4xl"
            style={{ fontSize: "clamp(2.25rem, 6.2vw, 4.5rem)" }}
          >
            {resource.title}
          </h1>
          <p className="mt-4 font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] text-[#9aa9bc]">
            {resource.category} · {isRelativeFile ? "INTERNAL FILE" : "EXTERNAL RESOURCE"}
            {resource.author ? ` · CURATED BY ${resource.author}` : ""}
          </p>
        </header>

        <section className="py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-y-10 lg:gap-x-8 border-b border-dotted border-white/[0.16]">
          <aside className="lg:col-span-3 space-y-6">
            <div>
              <h2 className="font-sans text-[22px] md:text-[26px] font-normal tracking-[-0.025em] text-white">
                Actions
              </h2>
              <p className="font-mono text-[10.5px] uppercase tracking-[1.2px] text-[#8a98ab] mt-1">
                {safeLink ? "Verified Link" : "Under Review"}
              </p>
            </div>

            <div className="flex flex-col items-start gap-[2px]">
              {safeLink && (
                <a
                  href={safeLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-[2px] min-h-[34px] group/btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                >
                  <span className="h-[34px] px-4 bg-[#1a2029] group-hover/btn:bg-[#27303f] transition-colors flex items-center font-mono text-[10.5px] font-semibold uppercase tracking-[1.3px] text-white">
                    {isRelativeFile ? "DOWNLOAD FILE" : "OPEN RESOURCE"}
                  </span>
                  <span className="w-[34px] h-[34px] bg-[#1a2029] group-hover/btn:bg-[#0e76ff] transition-colors flex items-center justify-center text-white shrink-0">
                    {isRelativeFile ? (
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </span>
                </a>
              )}
              <button
                type="button"
                onClick={handleShareLink}
                className="inline-flex items-center gap-[2px] min-h-[34px] group/share cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
              >
                <span className="h-[34px] px-4 bg-[#1a2029] group-hover/share:bg-[#27303f] transition-colors flex items-center font-mono text-[10.5px] font-semibold uppercase tracking-[1.3px] text-white">
                  SHARE LINK
                </span>
                <span className="w-[34px] h-[34px] bg-[#1a2029] group-hover/share:bg-[#0e76ff] transition-colors flex items-center justify-center text-white shrink-0">
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </button>
            </div>
          </aside>

          <div className="lg:col-span-9 space-y-6">
            <div className="space-y-3 pt-5 border-t border-dotted border-white/[0.16]">
              <h3 className="font-sans text-[19px] font-medium tracking-[-0.02em] text-white">
                Overview
              </h3>
              <p className="text-[15px] text-[#b9cde6]/80 leading-[1.7] whitespace-pre-wrap max-w-3xl">
                {resource.description || "Curated academic resource from the SHAIDS Knowledge Base."}
              </p>
            </div>

            {resource.tags && resource.tags.length > 0 && (
              <div className="pt-5 border-t border-dotted border-white/[0.14] flex flex-wrap gap-x-5 gap-y-2 font-mono text-[10.5px] uppercase tracking-[1.2px] text-[#9aa9bc]">
                {resource.tags.map((tag, idx) => (
                  <span key={`${tag}-${idx}`}>#{tag}</span>
                ))}
              </div>
            )}

            <p className="pt-5 border-t border-dotted border-white/[0.14] text-[13px] text-[#9aa9bc] leading-relaxed max-w-3xl">
              Shared for personal, non-commercial educational use. All notes, repositories, and
              external links remain credited to their respective authors and rights holders.{" "}
              <Link
                href="/terms#terms-ip"
                className="text-white underline underline-offset-4 decoration-white/40 hover:text-[#9ec5ff] hover:decoration-[#9ec5ff] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
              >
                Attribution &amp; takedown notice
              </Link>
              .
            </p>
          </div>
        </section>

        <div className="pt-8 pb-4">
          <ScrollTextReveal
            tone="dark"
            text="Shared knowledge accelerates every batch — explore notes, manuals, and roadmaps curated by the AI & DS community."
          />
        </div>
      </div>
    </div>
  );
}
