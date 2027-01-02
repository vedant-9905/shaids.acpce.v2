"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface AdminPreviewFrameProps {
  label: string;
  href?: string;
  hrefLabel?: string;
  className?: string;
  children: ReactNode;
}

/**
 * Shared sapphire preview container matching `AdminHeroNewsManager` and
 * `AdminHeroCarouselManager` so every admin editor previews the exact live UI it updates.
 */
export default function AdminPreviewFrame({
  label,
  href,
  hrefLabel = "OPEN PAGE",
  className = "",
  children,
}: AdminPreviewFrameProps) {
  return (
    <div
      className={`p-4 md:p-5 bg-gradient-to-br from-[#041328] via-[#0a4084] to-[#1e5bb0] border border-white/10 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span className="font-mono text-[10px] uppercase tracking-[1.4px] text-white/75">
          {label}
        </span>
        {href && (
          <Link
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[1.2px] text-white/80 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
          >
            {hrefLabel}
            <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
          </Link>
        )}
      </div>
      {children}
    </div>
  );
}
