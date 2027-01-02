import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, AtSign, Globe, Mail, MapPin } from "lucide-react";
import PageAtmosphericBackdrop from "@/components/PageAtmosphericBackdrop";
import ScrollTextReveal from "@/components/ScrollTextReveal";
import CopyReveal from "@/components/CopyReveal";
import TextReveal from "@/components/TextReveal";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms of Use, Disclaimer & Code of Conduct",
  description:
    "Terms of Use, educational disclaimer, intellectual property policy, credits, takedown process, and event Code of Conduct for the SHAIDS ACPCE portal.",
  path: "/terms",
});

interface TermItem {
  heading: string;
  text: string;
}

interface TermGroup {
  id: string;
  label: string;
  items: TermItem[];
}

const TERM_GROUPS: TermGroup[] = [
  {
    id: "overview",
    label: "Acceptance & Purpose",
    items: [
      {
        heading: "Acceptance of Terms",
        text: "By accessing or using the SHAIDS ACPCE website, you agree to these Terms of Use and all applicable institutional rules and laws of India. If you do not agree, please discontinue use of the site.",
      },
      {
        heading: "Purpose of the Platform",
        text: "This portal is the digital hub of the Student's Hub of Artificial Intelligence & Data Science (SHAIDS), a student body of the Department of AI & Data Science, A. C. Patil College of Engineering (ACPCE), Navi Mumbai. It shares departmental announcements, event archives, student directories, faculty information, and study resources—and does not impersonate or replace the official ACPCE administrative website.",
      },
    ],
  },
  {
    id: "usage",
    label: "Usage & Code of Conduct",
    items: [
      {
        heading: "Permitted Educational Use",
        text: "Visitors may browse public announcements, view academic directories, and download approved notes, lab manuals, syllabi, and event brochures for personal, non-commercial educational use.",
      },
      {
        heading: "Event & Hackathon Code of Conduct",
        text: "Participants attending SHAIDS workshops, hackathons, VECTORS, KURUKSHETRA, RHYTHMS, or community initiatives agree to maintain respectful, inclusive conduct, uphold academic and coding integrity, and follow venue and safety rules set by faculty and student coordinators. Harassment, plagiarism, disruption, or misconduct may lead to removal from the event and escalation under ACPCE policy.",
      },
      {
        heading: "Prohibited Conduct",
        text: "You may not scrape or bulk-harvest personal profiles, disrupt site availability, bypass Cloudflare Turnstile or API rate limits, upload malicious files, or attempt unauthorized access to /admin or underlying infrastructure.",
      },
    ],
  },
  {
    id: "ip",
    label: "Intellectual Property & Credits",
    items: [
      {
        heading: "Platform & Institutional Ownership",
        text: "The portal's design, codebase, and original visual assets remain the intellectual property of Vedant Mahamunkar, Jay Nagavkar, and the Department of AI & Data Science, ACPCE, unless credited otherwise. Institutional emblems (ACPCE, ACM, SHAIDS), student capstone projects, and linked third-party materials remain owned by their respective rights holders.",
      },
      {
        heading: "Photo Consent & Takedown Procedure",
        text: "Event photos and media are posted with departmental coordination. If you hold copyright to material shown here or wish to request removal of a photo, video, or listing featuring you (including images involving minors), email the Faculty Coordinator below with the page URL and details. Verified takedown or credit requests are resolved within 15 working days.",
      },
      {
        heading: "Open-Source & Asset Credits",
        text: "This portal is built with open-source software including Next.js, React, Tailwind CSS, Framer Motion, Three.js, Lucide icons, and Lenis, along with fallback stock imagery from Unsplash. All third-party libraries and assets remain subject to their respective licenses.",
      },
    ],
  },
  {
    id: "admin",
    label: "Admin Portal & External Links",
    items: [
      {
        heading: "Authorized Administrative Access",
        text: "Content management under /admin is restricted to role-verified administrators. Unauthorized login attempts, credential sharing, session tampering, or abuse of admin APIs violate the Information Technology Act, 2000 and ACPCE disciplinary policy.",
      },
      {
        heading: "Admin Uploads & Imports",
        text: "Administrators uploading photographs, event galleries, PDF brochures, or importing Student Committee spreadsheets must hold appropriate departmental permission and ensure published content respects student privacy, consent, and copyright.",
      },
      {
        heading: "External Links, Forms & Event Fees",
        text: "The portal links to external platforms such as event registration forms, GitHub repositories, Google Drive folders, LinkedIn, Instagram, and the official ACPCE website. SHAIDS and ACPCE do not control external sites' availability, terms, or privacy practices. This website does not collect payments or process transactions; if any event uses an external registration fee, payment handling and refund or cancellation rules are governed solely by the official college or approved organizer.",
      },
    ],
  },
  {
    id: "disclaimer",
    label: "Disclaimer & Governing Law",
    items: [
      {
        heading: "Educational & Institutional Disclaimer",
        text: "Study notes, roadmaps, articles, schedules, and archive records on this site are provided for general informational and educational reference only—not as official university or examination circulars, legal advice, or professional advice. Always verify critical academic dates, exam rules, and official notices directly with the Department of AI & Data Science office or acpce.ac.in.",
      },
      {
        heading: "Disclaimer of Warranties & Liability",
        text: 'The website and all curated resources are provided on an "as-is" and "as-available" basis without warranties of completeness or uninterrupted uptime. To the fullest extent permitted by law, neither the developers, student committee members, nor the Department of AI & Data Science shall be liable for indirect, incidental, or consequential losses resulting from your use of, or inability to use, the portal or any linked external resource.',
      },
      {
        heading: "Updates & Severability",
        text: "These terms may be revised periodically as the portal evolves. Continued use after updates are posted constitutes acceptance of the revised terms. If any provision is held unenforceable, the remaining provisions stay in effect.",
      },
      {
        heading: "Governing Law & Jurisdiction",
        text: "These Terms of Use are governed by the laws of India, including the Information Technology Act, 2000 and applicable provisions of the DPDP Act, 2023 and DPDP Rules, 2025. Any disputes are subject to the exclusive jurisdiction of the courts in Navi Mumbai, Maharashtra.",
      },
    ],
  },
];

export default function TermsOfUsePage() {
  const year = 2027;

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
            className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[1.2px] text-[#9aa9bc] hover:text-white transition-colors mb-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            BACK TO HOME
          </Link>

          <TextReveal
            text="Terms of Use"
            as="h1"
            className="font-sans font-normal tracking-[-0.04em] leading-[0.98] text-white text-[clamp(2.25rem,6.2vw,4.5rem)]"
          />
          <CopyReveal
            delay={0.12}
            className="mt-4 text-[17px] md:text-[20px] text-[#dce8f8]/86 max-w-3xl leading-[1.45]"
          >
            Feature-wise rules covering portal use, event Code of Conduct, intellectual property and
            takedown requests, educational disclaimer, and governing law.
          </CopyReveal>
          <p className="mt-4 font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] text-[#9aa9bc] tabular-nums">
            Last updated: January {year} · Governed by the laws of India
          </p>
        </header>

        {/* Feature-Wise Term Sections */}
        <div className="divide-y divide-dotted divide-white/[0.16] border-b border-dotted border-white/[0.16]">
          {TERM_GROUPS.map((group) => (
            <section
              key={group.id}
              id={`terms-${group.id}`}
              aria-labelledby={`terms-heading-${group.id}`}
              className="py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-y-8 lg:gap-x-8 scroll-mt-28"
            >
              <CopyReveal as="div" className="lg:col-span-3">
                <h2
                  id={`terms-heading-${group.id}`}
                  className="font-sans text-[22px] md:text-[25px] font-normal tracking-[-0.025em] leading-snug text-white"
                >
                  {group.label}
                </h2>
              </CopyReveal>

              <div className="lg:col-span-9 divide-y divide-dotted divide-white/[0.14]">
                {group.items.map((item, idx) => (
                  <CopyReveal
                    as="div"
                    delay={Math.min(idx * 0.04, 0.16)}
                    key={item.heading}
                    className="py-6 first:pt-0 last:pb-0 space-y-2"
                  >
                    <h3 className="font-sans text-[18px] font-medium tracking-[-0.02em] leading-snug text-white">
                      {item.heading}
                    </h3>
                    <p className="text-[14.5px] text-[#cfe0f5]/84 leading-[1.7] max-w-3xl">
                      {item.text}
                    </p>
                  </CopyReveal>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Dedicated Contact Section */}
        <section
          id="terms-contact"
          aria-labelledby="terms-contact-heading"
          className="relative my-12 md:my-16 p-6 sm:p-8 bg-white/[0.04] backdrop-blur-[12px] border-t border-dotted border-white/[0.24] grid grid-cols-1 lg:grid-cols-12 gap-8 scroll-mt-28"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] bg-[#0e76ff]"
          />

          <div className="lg:col-span-4 space-y-2">
            <div className="font-mono text-[10.5px] font-semibold uppercase tracking-[1.4px] text-[#93c5fd]">
              CONTACT &amp; INQUIRIES
            </div>
            <h2
              id="terms-contact-heading"
              className="font-sans text-[22px] font-normal tracking-[-0.025em] text-white"
            >
              Questions or takedown requests?
            </h2>
            <p className="text-[14px] text-[#cfe0f5]/80 leading-relaxed">
              Reach out to the Faculty Coordinator or SHAIDS student leadership for policy,
              copyright, credit, or event-conduct inquiries.
            </p>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6 font-mono text-[11px]">
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-[#93c5fd] uppercase tracking-[1.2px] font-semibold">
                <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Faculty Coordinator
              </div>
              <a
                href="mailto:suriyakala@acpce.ac.in"
                className="inline-flex items-center gap-1 font-sans text-[14px] text-white hover:text-[#93c5fd] transition-colors break-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
              >
                suriyakala@acpce.ac.in
              </a>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-[#93c5fd] uppercase tracking-[1.2px] font-semibold">
                <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Club Contacts
              </div>
              <div className="font-sans text-[13.5px] text-[#e4eefb]/88 space-y-1.5">
                <div>
                  <span className="text-[#9aa9bc] font-mono text-[10.5px] uppercase tracking-[1px] mr-1.5">
                    President:
                  </span>
                  <a
                    href="mailto:jagdishjay@acpce.ac.in"
                    className="text-white hover:text-[#93c5fd] transition-colors break-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                  >
                    jagdishjay@acpce.ac.in
                  </a>
                </div>
                <div>
                  <span className="text-[#9aa9bc] font-mono text-[10.5px] uppercase tracking-[1px] mr-1.5">
                    Tech Sec:
                  </span>
                  <a
                    href="mailto:vedantmahamunkar@acpce.ac.in"
                    className="text-white hover:text-[#93c5fd] transition-colors break-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                  >
                    vedantmahamunkar@acpce.ac.in
                  </a>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[#93c5fd] uppercase tracking-[1.2px] font-semibold">
                <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Department Office
              </div>
              <p className="font-sans text-[13.5px] text-[#e4eefb]/88 leading-relaxed">
                Dept. of AI &amp; Data Science, ACPCE, Plot No. 17, Sector 4, Kharghar, Navi
                Mumbai – 410 210
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[#93c5fd] uppercase tracking-[1.2px] font-semibold">
                <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Official Social Channels
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <a
                  href="https://instagram.com/shaids_acpce/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-sans text-[14px] text-white hover:text-[#93c5fd] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                >
                  <AtSign className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  shaids_acpce
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                <a
                  href="https://www.linkedin.com/company/shaids-acpce"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-sans text-[14px] text-white hover:text-[#93c5fd] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                >
                  LinkedIn
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>

        <div className="py-6 border-t border-dotted border-white/[0.16] flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono text-[10.5px] uppercase tracking-[1.2px] text-[#9aa9bc]">
          <p>© {year} Vedant Mahamunkar &amp; Jay Nagavkar · SHAIDS, ACPCE.</p>
          <Link
            href="/privacy"
            className="text-white hover:text-[#9ec5ff] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
          >
            View Privacy &amp; Cookie Policy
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
