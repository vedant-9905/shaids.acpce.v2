import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Calendar } from "lucide-react";

export const metadata: Metadata = {
  title: "404 — Page Not Found",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <div
      className="w-full min-h-dvh bg-[#02040a] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] pb-24 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] flex items-center justify-center"
      data-theme="dark"
    >
      <div className="card-frosted max-w-xl w-full p-8 md:p-12 border border-white/10 has-pin has-pin--light space-y-6">
        <div className="mono-small text-[#0e76ff] font-bold">ERROR 404 • ROUTE NOT FOUND</div>
        <h1 className="text-4xl md:text-6xl font-bold font-sans tracking-tighter leading-none">
          404 — Page Not Found
        </h1>
        <p className="text-sm text-[#a3a3a3] leading-relaxed">
          The page you are looking for does not exist or may have been moved within the SHAIDS ACPCE portal.
        </p>
        <div className="flex flex-wrap gap-3 pt-2 font-mono text-xs">
          <Link
            href="/"
            className="px-5 py-2.5 bg-[#0e76ff] text-white font-bold inline-flex items-center gap-2 hover:bg-[#0062df] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            RETURN TO HOME
          </Link>
          <Link
            href="/events"
            className="px-5 py-2.5 border border-[#262626] bg-[#080d1a] text-[#a3a3a3] hover:text-white inline-flex items-center gap-2 transition-colors"
          >
            <Calendar className="w-4 h-4" />
            BROWSE EVENTS
          </Link>
        </div>
      </div>
    </div>
  );
}
