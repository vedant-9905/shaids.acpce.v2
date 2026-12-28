import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PageAtmosphericBackdrop from "@/components/PageAtmosphericBackdrop";
import ScrollTextReveal from "@/components/ScrollTextReveal";
import CopyReveal from "@/components/CopyReveal";
import TextReveal from "@/components/TextReveal";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms of Use",
  description:
    "Terms of Use governing the SHAIDS Portal at the Department of Artificial Intelligence & Data Science, ACPCE.",
  path: "/terms",
});

export default function TermsOfUsePage() {
  const year = new Date().getFullYear();

  const sections = [
    {
      title: "1. Acceptance",
      body: "By accessing or using the SHAIDS ACPCE website, you agree to be bound by these Terms of Use and all applicable institutional and statutory regulations.",
    },
    {
      title: "2. About This Website",
      body: "This platform serves as the official digital hub for the Student's Hub for Artificial Intelligence & Data Science (SHAIDS) at A. C. Patil College of Engineering (ACPCE), Navi Mumbai.",
    },
    {
      title: "3. Intellectual Property",
      body: "All portal architecture, visual assets, curated study compilations, and departmental branding remain the intellectual property of Vedant Mahamunkar and the Department of AI & Data Science, ACPCE, unless attributed otherwise.",
    },
    {
      title: "4. Permitted Use",
      body: "Visitors may browse public announcements, download approved academic resources, and access event information for personal educational use. Automated scraping, bulk harvesting, and unauthorized admin intrusion attempts are strictly prohibited.",
    },
    {
      title: "5. Admin Panel Access",
      body: "Unauthorized access, credential probing, or tampering with /admin endpoints constitutes a violation under the Information Technology Act, 2000 (India) and institutional disciplinary policy.",
    },
    {
      title: "6. Accuracy of Information",
      body: "While the SHAIDS committee strives to keep schedules, toppers, and announcements accurate and up to date, event timings, venues, and details are subject to departmental revision.",
    },
    {
      title: "7. External Links",
      body: "This website links to external resources (such as GitHub, registration portals, and social channels). SHAIDS and ACPCE are not responsible for the availability, content, or privacy practices of external third-party websites.",
    },
    {
      title: "8. Disclaimer of Liability",
      body: 'The platform and study resources are provided on an "as-is" basis without warranties of any kind. Neither the developers nor the department shall be liable for indirect or incidental damages arising from portal use.',
    },
    {
      title: "9. Governing Law",
      body: "These Terms of Use are governed by the laws of India, including the Information Technology Act, 2000, with exclusive jurisdiction in the courts of Navi Mumbai, Maharashtra.",
    },
    {
      title: "10. Changes to Terms",
      body: "We reserve the right to update these Terms of Use at any time without prior individual notice. Continued use of the portal constitutes acceptance of revised terms.",
    },
    {
      title: "11. Contact",
      body: "Questions regarding these Terms of Use may be directed through the official SHAIDS Instagram (@shaids_acpce) or the Department of AI & Data Science office at ACPCE, Navi Mumbai.",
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
            text="Terms of Use"
            as="h1"
            className="font-sans font-normal tracking-[-0.04em] leading-[0.98] text-white text-[clamp(2.25rem,6.2vw,4.5rem)]"
          />
          <CopyReveal delay={0.12} className="mt-4 text-[17px] md:text-[20px] text-[#b9cde6]/80 max-w-3xl leading-[1.45]">
            Conditions governing access, resources, and departmental content on the SHAIDS portal.
          </CopyReveal>
          <p className="mt-4 font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] text-[#9aa9bc] tabular-nums">
            Last updated: October {year}
          </p>
        </header>

        <section className="py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-y-10 lg:gap-x-8 border-b border-dotted border-white/[0.16]">
          <CopyReveal as="div" className="lg:col-span-3">
            <h2 className="font-sans text-[22px] md:text-[26px] font-normal tracking-[-0.025em] text-white">
              Terms &amp; Clauses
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
            href="/privacy"
            className="text-white hover:text-[#9ec5ff] transition-colors shrink-0"
          >
            View Privacy Policy
          </Link>
        </div>

        <div className="pt-4 pb-4">
          <ScrollTextReveal
            tone="dark"
            text="Responsible use keeps our shared academic archives, event platforms, and student tools dependable for every batch."
          />
        </div>
      </div>
    </div>
  );
}
