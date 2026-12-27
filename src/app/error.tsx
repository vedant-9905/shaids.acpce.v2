"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, ArrowLeft } from "lucide-react";

export default function Error({
  error,
  retry,
  reset,
}: {
  error: unknown;
  retry?: () => void;
  reset?: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const handleRetry = () => {
    if (retry) {
      retry();
    } else if (reset) {
      reset();
    }
  };

  return (
    <div
      className="w-full min-h-dvh bg-[#02040a] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] pb-24 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] flex items-center justify-center"
      data-theme="dark"
    >
      <div className="card-frosted max-w-lg w-full p-8 md:p-10 border border-white/10 has-pin has-pin--light space-y-6">
        <div className="mono-small text-[#0e76ff] font-bold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          SYSTEM RECOVERY BOUNDARY
        </div>
        <h1 className="text-3xl md:text-4xl font-bold font-sans tracking-tight">
          Something Went Wrong
        </h1>
        <p className="text-sm text-[#a3a3a3] leading-relaxed">
          An unexpected error interrupted this page. You can retry loading this view or return to the homepage.
        </p>
        <div className="flex flex-wrap gap-3 pt-2 font-mono text-xs">
          <button
            type="button"
            onClick={handleRetry}
            className="px-5 py-2.5 bg-[#0e76ff] text-white font-bold inline-flex items-center gap-2 hover:bg-[#0062df] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            TRY AGAIN
          </button>
          <Link
            href="/"
            className="px-5 py-2.5 border border-[#262626] bg-[#080d1a] text-[#a3a3a3] hover:text-white inline-flex items-center gap-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            BACK TO HOME
          </Link>
        </div>
      </div>
    </div>
  );
}
