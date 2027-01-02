import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, AtSign, Globe, Mail, MapPin } from "lucide-react";
import PageAtmosphericBackdrop from "@/components/PageAtmosphericBackdrop";
import ScrollTextReveal from "@/components/ScrollTextReveal";
import CopyReveal from "@/components/CopyReveal";
import TextReveal from "@/components/TextReveal";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "Privacy Policy, Cookie & Browser Storage Disclosure, and DPDP Act 2023 / Rules 2025 notice for the SHAIDS ACPCE portal.",
  path: "/privacy",
});

interface PolicyItem {
  heading: string;
  text: string;
}

interface PolicyGroup {
  id: string;
  label: string;
  items: PolicyItem[];
}

const POLICY_GROUPS: PolicyGroup[] = [
  {
    id: "overview",
    label: "Overview & Scope",
    items: [
      {
        heading: "Who We Are",
        text: "SHAIDS (Student's Hub of Artificial Intelligence & Data Science) is the student body of the Department of Artificial Intelligence & Data Science at A. C. Patil College of Engineering (ACPCE), Sector 4, Kharghar, Navi Mumbai – 410 210, Maharashtra, India. This portal is a student-department initiative and does not impersonate official ACPCE administrative notices.",
      },
      {
        heading: "Scope of This Policy",
        text: "This policy covers the public SHAIDS portal, event and fest pages, resource archives, directory pages, and the restricted /admin management panel. The website does not offer public user accounts, sell products, process payments, or run advertising profiles.",
      },
    ],
  },
  {
    id: "cookies-storage",
    label: "Cookies & Browser Storage",
    items: [
      {
        heading: "Academic Information Published",
        text: "With departmental and committee coordination, the portal displays events, flagship fests (VECTORS, KURUKSHETRA, RHYTHMS), hero updates, student committee rosters, faculty profiles, curated study notes and PDF brochures, academic toppers, NPTEL certifications, competition highlights, and capstone project showcases.",
      },
      {
        heading: "No Tracking or Advertising Cookies",
        text: "Public visitors are not tracked with third-party advertising, behavioral, or cross-site tracking cookies, and we never sell, rent, or trade visitor or student information. Strictly necessary technical tokens or cookies are used only when an administrator visits /admin/login (Cloudflare Turnstile bot protection) or signs in (ephemeral admin auth session). Aggregated public traffic and Core Web Vitals are measured via cookieless, first-party Vercel Web Analytics and Speed Insights (excluding /admin routes).",
      },
      {
        heading: "Local Cache, Live Sync & Controls",
        text: "To load pages quickly and reflect department updates live without repeated refreshes, your browser may store public site snapshots in localStorage and sync across open tabs via BroadcastChannel. Real-time updates are pushed over a read-only Supabase Realtime WebSocket connection. Admin session tokens live strictly in sessionStorage. You can clear cookies and site storage anytime through your browser settings.",
      },
    ],
  },
  {
    id: "external-forms-photos",
    label: "Forms & Photo Consent",
    items: [
      {
        heading: "External RSVP & Registration Forms",
        text: "This website does not host public RSVP, resume-upload, or payment forms. When an event links to an external registration form (such as Google Forms or a fest registration portal), any information you submit there—such as your name, roll number, email, phone number, or resume—is collected under that form's notice and used strictly for event coordination. Any form managed by SHAIDS avoids pre-ticked consent boxes.",
      },
      {
        heading: "Event Photos, Videos & Minors",
        text: "Event photography, close-ups, and highlight videos of students are published with departmental coordination and participant awareness. For identifiable close-ups or images involving minors, we take additional care to obtain permission before posting. Anyone featured may request prompt credit adjustment, blurring, or removal using the Faculty Coordinator or leadership contacts below.",
      },
    ],
  },
  {
    id: "admin-security",
    label: "Admin Portal & Security",
    items: [
      {
        heading: "Authentication, 2FA & Ephemeral Sessions",
        text: "Access to /admin is restricted to role-verified administrators listed in our access-control table (public.admin_roles) using Supabase Auth and optional TOTP two-factor authentication (AAL2). Admin sessions are stored strictly in sessionStorage, terminate automatically after 3 minutes of inactivity, and clear on tab close or sign-out.",
      },
      {
        heading: "Audit Logs & Abuse Protection",
        text: "Administrative changes (creating, editing, reordering, or deleting records and managing admin accounts) are logged in audit_logs with the acting administrator's name, email, action summary, and timestamp for institutional accountability. API routes and admin sign-in apply short-lived IP-based rate limiting and bot verification to prevent brute-force abuse.",
      },
      {
        heading: "Media Uploads & Roster Imports",
        text: "Uploaded images (including HEIC photos) are validated and compressed directly inside your browser using a Web Worker before being sent to object storage. PDF brochures are header-verified before upload. Student committee spreadsheets or CSV bulk imports initiated by admins are processed strictly to populate directory records.",
      },
    ],
  },
  {
    id: "infrastructure",
    label: "Third-Party Services",
    items: [
      {
        heading: "Supabase (Database, Auth, Storage & Realtime)",
        text: "Hosts public academic content, administrator authentication, uploaded media assets (shaids-assets), and WebSocket live-sync channels. Infrastructure-level processing is governed by Supabase's Privacy Policy.",
      },
      {
        heading: "Vercel (Hosting, Edge Delivery & Cookieless Analytics)",
        text: "Serves the application over HTTPS/TLS, caches public pages, and handles standard HTTP connection metadata (such as IP address and request logs) required for reliable delivery and security. Also provides cookieless, first-party Web Analytics and Speed Insights using anonymized, ephemeral 24-hour request hashes to monitor aggregate traffic and page speed (excluding /admin routes).",
      },
      {
        heading: "Cloudflare Turnstile (Admin Login Only)",
        text: "Protects /admin/login against automated bots by evaluating technical browser signals strictly when an administrator opens the sign-in page. It is not loaded on public browsing pages.",
      },
      {
        heading: "SMTP Email Delivery (Admin Invites Only)",
        text: "One-time onboarding invite emails are sent via configured SMTP mail servers (such as Gmail SMTP) solely to email addresses entered by a Superadmin when provisioning a new administrator.",
      },
      {
        heading: "Imagery & External Websites",
        text: "Fallback placeholder images may load from Unsplash. External links—including event registration forms, GitHub repositories, Google Drive resources, LinkedIn, Instagram, and the official ACPCE website—operate independently under their own privacy policies.",
      },
    ],
  },
  {
    id: "rights",
    label: "Retention & Your Rights",
    items: [
      {
        heading: "Data Retention",
        text: "Academic records, event archives, toppers, and committee rosters are retained by academic year for historical reference. Replaced or orphaned uploaded media files are cleaned from storage periodically. Ephemeral admin session tokens are cleared upon sign-out or inactivity timeout.",
      },
      {
        heading: "Access, Correction & Removal Rights",
        text: "Consistent with India's Digital Personal Data Protection (DPDP) Act, 2023, DPDP Rules, 2025, and data-minimization principles for outside speakers and alumni, anyone whose details appear on this site may request access, correction, withdrawal of consent, or removal of their published profile, photograph, or listing. Verified requests are processed within 15 working days.",
      },
      {
        heading: "Updates to This Policy",
        text: "We may revise this Privacy Policy as portal features or legal requirements evolve. Changes take effect once posted on this page with the updated date shown above.",
      },
    ],
  },
];

export default function PrivacyPolicyPage() {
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
            text="Privacy Policy"
            as="h1"
            className="font-sans font-normal tracking-[-0.04em] leading-[0.98] text-white text-[clamp(2.25rem,6.2vw,4.5rem)]"
          />
          <CopyReveal
            delay={0.12}
            className="mt-4 text-[17px] md:text-[20px] text-[#dce8f8]/86 max-w-3xl leading-[1.45]"
          >
            Clear, feature-by-feature details on privacy, cookies and browser storage, photo
            consent, admin security, and third-party infrastructure on the SHAIDS portal.
          </CopyReveal>
          <p className="mt-4 font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] text-[#9aa9bc] tabular-nums">
            Last updated: January {year} · Aligned with IT Act, 2000, DPDP Act, 2023 &amp; Rules,
            2025
          </p>
        </header>

        {/* Feature-Wise Policy Sections */}
        <div className="divide-y divide-dotted divide-white/[0.16] border-b border-dotted border-white/[0.16]">
          {POLICY_GROUPS.map((group) => (
            <section
              key={group.id}
              id={`privacy-${group.id}`}
              aria-labelledby={`privacy-heading-${group.id}`}
              className="py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-y-8 lg:gap-x-8 scroll-mt-28"
            >
              <CopyReveal as="div" className="lg:col-span-3">
                <h2
                  id={`privacy-heading-${group.id}`}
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

        {/* Dedicated Contact & Grievance Section */}
        <section
          id="privacy-contact"
          aria-labelledby="privacy-contact-heading"
          className="relative my-12 md:my-16 p-6 sm:p-8 bg-white/[0.04] backdrop-blur-[12px] border-t border-dotted border-white/[0.24] grid grid-cols-1 lg:grid-cols-12 gap-8 scroll-mt-28"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] bg-[#0e76ff]"
          />

          <div className="lg:col-span-4 space-y-2">
            <div className="font-mono text-[10.5px] font-semibold uppercase tracking-[1.4px] text-[#93c5fd]">
              GRIEVANCE &amp; DATA REQUESTS
            </div>
            <h2
              id="privacy-contact-heading"
              className="font-sans text-[22px] font-normal tracking-[-0.025em] text-white"
            >
              Need a correction or removal?
            </h2>
            <p className="text-[14px] text-[#cfe0f5]/80 leading-relaxed">
              Contact the Faculty Coordinator or SHAIDS leadership directly. Verified data, photo,
              and takedown requests are processed within 15 working days.
            </p>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6 font-mono text-[11px]">
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-[#93c5fd] uppercase tracking-[1.2px] font-semibold">
                <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Faculty Coordinator (Grievance Contact)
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
            href="/terms"
            className="text-white hover:text-[#9ec5ff] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
          >
            View Terms, Disclaimer &amp; Code of Conduct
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
