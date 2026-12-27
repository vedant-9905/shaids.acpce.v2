"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function DetailLoadingState({ message }: { message: string }) {
  return (
    <div
      className="w-full min-h-dvh bg-[#02040a] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] pb-24 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] flex items-center justify-center font-mono text-xs"
      data-theme="dark"
    >
      <div className="flex items-center gap-3 text-[#a3a3a3]">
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
      className="w-full min-h-dvh bg-[#02040a] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] pb-24 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] flex flex-col items-center justify-center font-mono text-xs text-center"
      data-theme="dark"
    >
      <h1 className="text-3xl font-bold font-sans text-white mb-3">{title}</h1>
      <p className="text-[#a3a3a3] mb-8 max-w-md">{description}</p>
      <Link
        href={backHref}
        className="px-6 py-3 bg-[#0e76ff] text-white font-bold hover:bg-[#0062df] inline-flex items-center gap-2 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        {backLabel}
      </Link>
    </div>
  );
}
