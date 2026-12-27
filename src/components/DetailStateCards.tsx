"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PageAtmosphericBackdrop from "@/components/PageAtmosphericBackdrop";

export function DetailLoadingState({ message }: { message: string }) {
  return (
    <div
      className="relative w-full min-h-dvh overflow-x-clip bg-[#000000] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] pb-24 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] flex items-center justify-center font-mono text-xs"
      data-theme="dark"
    >
      <PageAtmosphericBackdrop />
      <div className="relative z-10 flex items-center gap-3 text-[#b9cde6]/80">
        <div className="w-5 h-5 border-2 border-[#0e76ff] border-t-transparent rounded-full animate-spin" />
        <span>{message.toUpperCase()}</span>
      </div>
    </div>
  );
}

export function DetailNotFoundState({
  title,
  description,
  backHref,
  backLabel,
}: {
  title: string;
  description: string;
  backHref: string;
  backLabel: string;
}) {
  return (
    <div
      className="relative w-full min-h-dvh overflow-x-clip bg-[#000000] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] pb-24 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] flex flex-col items-center justify-center font-mono text-xs text-center"
      data-theme="dark"
    >
      <PageAtmosphericBackdrop />
      <div className="relative z-10 flex flex-col items-center">
        <h1 className="text-3xl md:text-5xl font-normal tracking-[-0.04em] font-sans text-white mb-3">
          {title}
        </h1>
        <p className="font-sans text-[16px] text-[#b9cde6]/80 mb-8 max-w-md">{description}</p>
        <Link
          href={backHref}
          className="inline-flex items-center gap-[2px] min-h-[34px] group/btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
        >
          <span className="w-[34px] h-[34px] bg-[#1a2029] group-hover/btn:bg-[#0e76ff] transition-colors flex items-center justify-center text-white shrink-0">
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
          <span className="h-[34px] px-4 bg-[#1a2029] group-hover/btn:bg-[#27303f] transition-colors flex items-center font-mono text-[10.5px] font-semibold uppercase tracking-[1.3px] text-white">
            {backLabel}
          </span>
        </Link>
      </div>
    </div>
  );
}
