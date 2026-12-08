"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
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
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#02040a] text-white flex items-center justify-center p-6 font-sans antialiased">
        <div className="max-w-lg w-full border border-white/10 bg-[#080d1a] p-8 md:p-10 space-y-6">
          <div className="text-xs font-mono tracking-widest uppercase text-[#0e76ff] font-bold">
            CRITICAL APPLICATION FALLBACK
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Application Error</h1>
          <p className="text-sm text-[#a3a3a3] leading-relaxed">
            The application encountered a critical error while rendering the shell.
          </p>
          <div className="flex flex-wrap gap-3 font-mono text-xs">
            <button
              type="button"
              onClick={handleRetry}
              className="px-5 py-2.5 bg-[#0e76ff] text-white font-bold hover:bg-[#0062df] transition-colors cursor-pointer"
            >
              RELOAD APPLICATION
            </button>
            <Link
              href="/"
              className="px-5 py-2.5 border border-[#262626] bg-[#02040a] text-[#a3a3a3] hover:text-white transition-colors"
            >
              HOME
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
