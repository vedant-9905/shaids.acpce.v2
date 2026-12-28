import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PageAtmosphericBackdrop from "@/components/PageAtmosphericBackdrop";
import ScrollTextReveal from "@/components/ScrollTextReveal";
import CopyReveal from "@/components/CopyReveal";
import TextReveal from "@/components/TextReveal";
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
      className="relative w-full min-h-dvh overflow-x-clip bg-[#000000] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] md:pt-32 pb-0 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-7"
      data-theme="dark"
    >
      <PageAtmosphericBackdrop />

      <div className="relative z-10 w-full max-w-[1440px] mx-auto">
        <header className="pb-12 md:pb-16 border-b border-dotted border-white/[0.16]">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[1.2px] text-[#8a98ab] hover:text-white transition-colors mb-6 focus-visible:outline-none focus-visible:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            BACK TO HOME
          </Link>

          <TextReveal
            text="Privacy Policy"
            as="h1"
            className="font-sans font-normal tracking-[-0.04em] leading-[0.98] text-white text-[clamp(2.25rem,6.2vw,4.5rem)]"
          />
          <CopyReveal delay={0.12} className="mt-4 text-[17px] md:text-[20px] text-[#b9cde6]/80 max-w-3xl leading-[1.45]">
            How the SHAIDS portal handles public academic content, local caching, and data
            governance.
          </CopyReveal>
          <p className="mt-4 font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] text-[#9aa9bc] tabular-nums">
            Last updated: October {year}
          </p>
        </header>

        <section className="py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-y-10 lg:gap-x-8 border-b border-dotted border-white/[0.16]">
          <CopyReveal as="div" className="lg:col-span-3">
            <h2 className="font-sans text-[22px] md:text-[26px] font-normal tracking-[-0.025em] text-white">
              Policy Clauses
            </h2>
          </CopyReveal>

          <div className="lg:col-span-9 divide-y divide-dotted divide-white/[0.16]">
            {sections.map((section, idx) => (
              <CopyReveal
                as="div"
                delay={Math.min(idx * 0.04, 0.2)}
                key={section.title}
                className="py-7 first:pt-0 last:pb-0 space-y-2"
              >
                <h3 className="font-sans text-[19px] font-medium tracking-[-0.02em] leading-snug text-white">
                  {section.title}
                </h3>
                <p className="text-[14px] text-[#b9cde6]/75 leading-[1.7] max-w-3xl">
                  {section.body}
                </p>
              </CopyReveal>
            ))}
          </div>
        </section>

        <div className="py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono text-[10.5px] uppercase tracking-[1.2px] text-[#9aa9bc]">
          <p>© {year} Vedant Mahamunkar &amp; Jay Nagavkar · SHAIDS, ACPCE.</p>
          <Link
            href="/terms"
            className="text-white hover:text-[#9ec5ff] transition-colors shrink-0"
          >
            View Terms of Use
          </Link>
        </div>

        <div className="pt-4 pb-4">
          <ScrollTextReveal
            tone="dark"
            text="Transparent governance for students, faculty, and contributors across the Department of AI & Data Science."
          />
        </div>
      </div>
    </div>
  );
}
