import type { Metadata } from "next";
import Image from "next/image";
import {
  Brain,
  Cpu,
  Database,
  Globe,
} from "lucide-react";
import ScrollTextReveal from "@/components/ScrollTextReveal";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Department Overview",
  description:
    "Established in 2021 with an expanded 120 intake — vision, mission, technical domains, PEOs, and PSOs of AI & DS at ACPCE.",
  path: "/about/overview",
});

const PEOS = [
  {
    number: "PEO 1",
    title: "Lifelong Learning & Technological Adaptation",
    desc: "To engage in lifelong learning adapt with rapidly changing technologies in the field of Artificial Intelligence & Data Science.",
  },
  {
    number: "PEO 2",
    title: "Effective Teamwork & Ethical Responsibility",
    desc: "To work effectively in team and exhibit ethical responsibilities.",
  },
  {
    number: "PEO 3",
    title: "Multidisciplinary AI Systems Implementation",
    desc: "To enhance proficiency across multidisciplinary domains of engineering for the effective implementation of AI systems.",
  },
];

const PSOS = [
  {
    number: "PSO 1",
    title: "Programming Science & Data Insights",
    desc: "Exhibit proficiency of programming science, and security while extracting insights from the principles of Artificial Intelligence and Data science.",
  },
  {
    number: "PSO 2",
    title: "Engineering Practices & System Enhancement",
    desc: "Apply professional engineering practices, development, implementation and enhancement in AI systems.",
  },
];

const DOMAINS = [
  {
    index: "01",
    title: "Machine Learning & Neural Networks",
    icon: Brain,
    desc: "Supervised, unsupervised, reinforcement learning algorithms, neural network design, and automated MLOps pipelines.",
  },
  {
    index: "02",
    title: "Big Data & Cloud Infrastructure",
    icon: Database,
    desc: "Distributed computing architectures, high-performance data engineering, and enterprise cloud data pipelines.",
  },
  {
    index: "03",
    title: "Natural Language Processing & GenAI",
    icon: Cpu,
    desc: "Transformer architectures, large language models (LLMs), semantic analysis, and conversational AI agents.",
  },
  {
    index: "04",
    title: "Computer Vision & Edge Computing",
    icon: Globe,
    desc: "Real-time image classification, object detection (YOLOv8), pose estimation, and micro-controller edge deployment.",
  },
];

const STATS = [
  { value: "120", label: "Annual Student Intake", meta: "EXPANDED 2024–25" },
  { value: "480+", label: "Total Active Students", meta: "ALL COHORTS" },
  { value: "24+", label: "Faculty & Lab Researchers", meta: "AI & DS DEPT" },
];

export default function AboutOverviewPage() {
  return (
    <div className="flex flex-col">
      {/* 1. Light Ice-Blue Scroll-Scrubbed Reading Band (matches sharplink.com/about THE INSIGHT) */}
      <section
        data-theme="light"
        className="w-full overflow-hidden text-[#05080f]"
        style={{
          background:
            "linear-gradient(180deg, #cdddec 0%, #e4edf6 40%, #f6f8fb 76%, #faf9f5 100%)",
        }}
      >
        <ScrollTextReveal
          tone="light"
          badge="DEPARTMENT OVERVIEW"
          showProgressRule
          text="The Department of Artificial Intelligence & Data Science was established in 2021 with an initial intake of 60 students and expanded to 120 students from A.Y. 2024–25. Committed to strong theoretical foundations paired with hands-on laboratory learning, our faculty, modern labs, and student community drive innovation across Machine Learning, Deep Learning, Computer Vision, and emerging AI technologies."
        />

        {/* 2. Sky-to-White Atmospheric Emblem Divider (matches sharplink.com/about centerpiece) */}
        <div
          className="relative w-full py-20 md:py-28 px-6 flex items-center justify-center overflow-hidden"
          style={{
            background:
              "linear-gradient(180deg, #6da3e0 0%, #9ac3ee 36%, #dce9f7 72%, #f9fafc 100%)",
          }}
        >
          {/* Faint geometric crosshair frame */}
          <div className="relative w-44 h-44 sm:w-52 sm:h-52 flex items-center justify-center">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 border border-dashed border-[#0c2868]/30"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-1 -left-1 w-[7px] h-[7px] bg-white border border-[#0c2868]/40"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-1 -right-1 w-[7px] h-[7px] bg-white border border-[#0c2868]/40"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-1 -left-1 w-[7px] h-[7px] bg-white border border-[#0c2868]/40"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-1 -right-1 w-[7px] h-[7px] bg-[#0e76ff]"
            />
            <div className="relative w-28 h-28 sm:w-32 sm:h-32">
              <Image
                src="/images/shaids-logo.png"
                alt="SHAIDS Emblem"
                fill
                sizes="128px"
                className="object-contain drop-shadow-[0_14px_30px_rgba(12,40,104,0.22)]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Unboxed Blueprint Metrics Strip (Seamless Transition Into Dark Cobalt) */}
      <section
        data-theme="dark"
        className="w-full grid grid-cols-1 sm:grid-cols-3 border-t border-b border-dotted border-white/[0.16] bg-[#020816]"
      >
        {STATS.map((stat, idx) => (
          <div
            key={stat.label}
            className={`relative px-6 sm:px-8 py-10 md:py-12 flex flex-col justify-between gap-4 ${
              idx < STATS.length - 1
                ? "border-b sm:border-b-0 sm:border-r border-dotted border-white/[0.14]"
                : ""
            }`}
          >
            <span
              aria-hidden="true"
              className="absolute top-0 left-0 w-[6px] h-[6px] bg-[#0e76ff]"
            />
            <span className="font-mono text-[10.5px] uppercase tracking-[1.5px] text-[#8ec5ff]">
              {stat.meta}
            </span>
            <div
              className="font-sans font-normal text-white tracking-[-0.04em] leading-none"
              style={{ fontSize: "clamp(42px, 5vw, 64px)" }}
            >
              {stat.value}
            </div>
            <div className="font-mono text-[11px] uppercase tracking-[1.3px] text-[#b9cde6]/75">
              {stat.label}
            </div>
          </div>
        ))}
      </section>

      {/* 4. Vision & Mission Blueprint Grid */}
      <section
        className="w-full grid grid-cols-1 md:grid-cols-12 border-b border-dotted border-white/[0.16]"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 80% 70% at 15% 0%, rgba(22, 86, 178, 0.34) 0%, transparent 70%), linear-gradient(180deg, #061b3e 0%, #020816 100%)",
        }}
      >
        <div className="md:col-span-6 px-6 sm:px-8 md:px-10 py-12 md:py-16 border-b md:border-b-0 md:border-r border-dotted border-white/[0.14]">
          <div className="font-mono text-[11px] font-bold uppercase tracking-[1.6px] text-[#8ec5ff] mb-5 flex items-center gap-2">
            <span className="w-[5px] h-[5px] bg-[#0e76ff]" aria-hidden="true" />
            DEPARTMENT VISION
          </div>
          <p
            className="font-sans font-normal text-white tracking-[-0.025em] leading-[1.2]"
            style={{ fontSize: "clamp(22px, 2.3vw, 32px)" }}
          >
            &ldquo;To develop professionals in Artificial Intelligence &amp; Data Science
            Engineering who are socially responsible to meet the needs of society and industries.&rdquo;
          </p>
        </div>

        <div className="md:col-span-6 px-6 sm:px-8 md:px-10 py-12 md:py-16">
          <div className="font-mono text-[11px] font-bold uppercase tracking-[1.6px] text-[#8ec5ff] mb-5 flex items-center gap-2">
            <span className="w-[5px] h-[5px] bg-[#0e76ff]" aria-hidden="true" />
            DEPARTMENT MISSION
          </div>
          <ul className="space-y-4 text-[15px] md:text-[16px] text-[#d6e3f5]/85 leading-[1.6]">
            <li className="flex items-start gap-3">
              <span className="font-mono text-[11px] text-[#0e76ff] font-bold mt-1 shrink-0">
                01
              </span>
              <span>
                To offer a strong base knowledge through theory, hands-on lab experience, and the
                use of the latest technology.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-mono text-[11px] text-[#0e76ff] font-bold mt-1 shrink-0">
                02
              </span>
              <span>
                To offer a platform for engaging with professionals from the industry.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-mono text-[11px] text-[#0e76ff] font-bold mt-1 shrink-0">
                03
              </span>
              <span>
                To inculcate social awareness through co-curricular and extracurricular activities.
              </span>
            </li>
          </ul>
        </div>
      </section>

      {/* 5. Core Technical Domains (Left Rail + 4-Column Unboxed Blueprint Grid) */}
      <section className="w-full grid grid-cols-1 lg:grid-cols-12 border-b border-dotted border-white/[0.16] py-14 md:py-20 bg-[#020816]">
        <div className="lg:col-span-3 px-6 sm:px-8 pb-8 lg:pb-0">
          <h2 className="font-sans text-2xl md:text-[28px] font-normal tracking-[-0.03em] text-white">
            Core Domains
          </h2>
          <p className="font-mono text-[12px] text-[#94a3b8] mt-1.5">
            {DOMAINS.length}
          </p>
        </div>

        <div className="lg:col-span-9 px-6 sm:px-8 lg:px-0 lg:pr-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
          {DOMAINS.map((dom) => {
            const Icon = dom.icon;
            return (
              <div
                key={dom.title}
                className="relative pt-5 border-t border-dotted border-white/[0.18] flex flex-col gap-3"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-[-3px] left-0 w-[6px] h-[6px] bg-[#0e76ff]"
                />
                <div className="flex items-center justify-between text-[#8ec5ff]">
                  <span className="font-mono text-[10.5px] font-bold tracking-[1.4px]">
                    {dom.index}
                  </span>
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>
                <h3 className="font-sans text-[19px] font-medium tracking-[-0.02em] leading-snug text-white">
                  {dom.title}
                </h3>
                <p className="text-[13.5px] text-[#a9bad0] leading-[1.55]">
                  {dom.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. PEOs & PSOs Blueprint Columns */}
      <section className="w-full grid grid-cols-1 lg:grid-cols-12 border-b border-dotted border-white/[0.16] bg-[#000000]">
        <div className="lg:col-span-6 px-6 sm:px-8 md:px-10 py-14 md:py-16 border-b lg:border-b-0 lg:border-r border-dotted border-white/[0.14] space-y-6">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-sans text-2xl md:text-[28px] font-normal tracking-[-0.03em] text-white">
              Program Educational Objectives
            </h2>
            <span className="font-mono text-[11px] text-[#8ec5ff] shrink-0">
              {PEOS.length} PEOs
            </span>
          </div>
          <div className="divide-y divide-dotted divide-white/[0.14]">
            {PEOS.map((peo) => (
              <div key={peo.number} className="py-5 first:pt-2 space-y-1.5">
                <span className="font-mono text-[10.5px] font-bold tracking-[1.4px] text-[#0e76ff]">
                  {peo.number}
                </span>
                <h3 className="font-sans text-[17px] font-medium text-white">
                  {peo.title}
                </h3>
                <p className="text-[13.5px] text-[#9aa9bc] leading-[1.55]">
                  {peo.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 px-6 sm:px-8 md:px-10 py-14 md:py-16 space-y-6">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-sans text-2xl md:text-[28px] font-normal tracking-[-0.03em] text-white">
              Program Specific Outcomes
            </h2>
            <span className="font-mono text-[11px] text-[#8ec5ff] shrink-0">
              {PSOS.length} PSOs
            </span>
          </div>
          <div className="divide-y divide-dotted divide-white/[0.14]">
            {PSOS.map((pso) => (
              <div key={pso.number} className="py-5 first:pt-2 space-y-1.5">
                <span className="font-mono text-[10.5px] font-bold tracking-[1.4px] text-[#0e76ff]">
                  {pso.number}
                </span>
                <h3 className="font-sans text-[17px] font-medium text-white">
                  {pso.title}
                </h3>
                <p className="text-[13.5px] text-[#9aa9bc] leading-[1.55]">
                  {pso.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Closing Scroll-Scrubbed Statement (matches sharplink.com/about dark finale) */}
      <div className="w-full bg-[#000000] px-6 sm:px-8 md:px-10 pt-10">
        <ScrollTextReveal
          tone="dark"
          text="SHAIDS is shaped by students and mentors building the AI & Data Science community at ACPCE. Our focus is curiosity, engineering rigor, ethics, and real-world impact."
        />
      </div>
    </div>
  );
}
