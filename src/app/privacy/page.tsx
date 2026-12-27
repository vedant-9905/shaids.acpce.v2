import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "Privacy Policy for SHAIDS — Student's Hub for Artificial Intelligence & Data Science at ACPCE, Navi Mumbai.",
  path: "/privacy",
});

export default function PrivacyPolicyPage() {
  const year = new Date().getFullYear();

  const sections = [
    {
      title: "1. Who We Are",
      body: "SHAIDS (Student's Hub for Artificial Intelligence & Data Science) is the official student body of the Department of Artificial Intelligence & Data Science at A. C. Patil College of Engineering (ACPCE), Kharghar, Navi Mumbai, Maharashtra, India.",
    },
    {
      title: "2. Information We Display",
      body: "This portal publishes departmental academic information, upcoming events, flagship fests (VECTORS, KURUKSHETRA, RHYTHMS), student committee directories, faculty profiles, curated study resources, academic toppers, NPTEL certifications, and project showcases.",
    },
    {
      title: "3. Information We Collect",
      body: "We do not use tracking, analytics, or advertising cookies on public visitors. Public content data is synchronized via Supabase and optionally cached locally in your browser's localStorage solely to provide instant page loading. Please refer to Supabase's Privacy Policy for infrastructure-level data handling.",
    },
    {
      title: "4. Admin Panel",
      body: "Access to the /admin content management portal is restricted to authorized administrators authenticated via Supabase Auth. Admin sessions are verified against Supabase and stored in sessionStorage with an automatic 3-minute inactivity logout safeguard.",
    },
    {
      title: "5. Third-Party Services",
      body: "This website relies on Supabase (database, authentication, and media storage), Unsplash (fallback imagery), and Vercel (hosting and edge delivery). External links such as event registration forms or study repositories are governed by their respective platforms.",
    },
    {
      title: "6. Data Removal Requests",
      body: "Students, faculty, or contributors requesting updates or removal of their published profile or event media may contact the department administrator. Verified requests are processed within a 15-working-day SLA.",
    },
    {
      title: "7. Changes to This Policy",
      body: "We may revise this Privacy Policy periodically as portal capabilities evolve. Any material updates will be reflected directly on this page with an updated effective date.",
    },
    {
      title: "8. Contact",
      body: "For privacy questions or data removal requests, reach out via the official SHAIDS Instagram (@shaids_acpce) or through the Department of AI & Data Science at ACPCE, Navi Mumbai.",
    },
  ];

  return (
    <div
      className="w-full min-h-dvh bg-[#02040a] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] md:pt-32 pb-24 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-8"
      data-theme="dark"
    >
      <div className="layout-block max-w-4xl mx-auto space-y-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-xs text-[#a3a3a3] hover:text-[#0e76ff] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> BACK TO HOME
        </Link>

        <div className="border-b border-[#262626] pb-8 space-y-3">
          <div className="mono-small text-[#0e76ff] font-bold">LEGAL &amp; DATA GOVERNANCE</div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tighter font-sans">
            Privacy Policy
          </h1>
          <p className="text-xs font-mono text-[#a3a3a3]">Last updated: October {year}</p>
        </div>

        <div className="space-y-6">
          {sections.map((section) => (
            <section
              key={section.title}
              className="card-frosted p-6 border border-white/10 has-pin has-pin--light space-y-2"
            >
              <h2 className="text-lg font-bold font-sans text-white">{section.title}</h2>
              <p className="text-sm text-[#a3a3a3] leading-relaxed">{section.body}</p>
            </section>
          ))}
        </div>

        <p className="text-xs font-mono text-[#a3a3a3] pt-4 border-t border-[#262626]">
          © {year} Vedant Mahamunkar. Developed for SHAIDS — Dept. of AI &amp; DS, ACPCE.{" "}
          <Link href="/terms" className="text-[#0e76ff] hover:underline ml-2">
            View Terms of Use
          </Link>
        </p>
      </div>
    </div>
  );
}
