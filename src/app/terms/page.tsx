import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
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
      body: "The platform and study resources are provided on an \"as-is\" basis without warranties of any kind. Neither the developers nor the department shall be liable for indirect or incidental damages arising from portal use.",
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
          <div className="mono-small text-[#0e76ff] font-bold">PORTAL GOVERNANCE</div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tighter font-sans">
            Terms of Use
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
          <Link href="/privacy" className="text-[#0e76ff] hover:underline ml-2">
            View Privacy Policy
          </Link>
        </p>
      </div>
    </div>
  );
}
