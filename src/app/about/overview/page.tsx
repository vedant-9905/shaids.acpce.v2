import type { Metadata } from "next";
import {
  Brain,
  Cpu,
  Database,
  Globe,
} from "lucide-react";
import ScrollTextReveal from "@/components/ScrollTextReveal";
import CopyReveal from "@/components/CopyReveal";
import AnimatedCounter from "@/components/AnimatedCounter";
import ShaidsMedallion3D from "@/components/ShaidsMedallion3D";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Department Overview",
  description:
    "Established in 2021 with an expanded 120 intake — vision, mission, technical domains, PEOs, PSOs, and Program Outcomes (PO 1–PO 11) of AI & DS at ACPCE.",
  path: "/about/overview",
});

const PEOS = [
  {
    number: "PEO 1",
    title: "Lifelong Learning & Technological Adaptation",
    desc: "To engage in lifelong learning to adapt with rapidly changing technologies in the field of Artificial Intelligence & Data Science.",
  },
  {
    number: "PEO 2",
    title: "Multidisciplinary AI Systems Implementation",
    desc: "To enhance proficiency across multidisciplinary domains of engineering for the effective implementation of AI systems.",
  },
];

const PSOS = [
  {
    number: "PSO 1",
    title: "Programming, Data Science & Security",
    desc: "Exhibit proficiency in programming, data science, and security, while extracting insights from the principles of Artificial Intelligence and data science.",
  },
  {
    number: "PSO 2",
    title: "Engineering Practices & System Enhancement",
    desc: "Apply professional engineering practices and strategies for the design, development, implementation & enhancement in AI systems.",
  },
];

const POS = [
  {
    number: "PO 1",
    title: "Engineering Knowledge",
    desc: "Apply knowledge of mathematics, natural science, computing, engineering fundamentals and an engineering specialization as specified in WK1 to WK4 respectively to develop the solution of complex engineering problems.",
  },
  {
    number: "PO 2",
    title: "Problem Analysis",
    desc: "Identify, formulate, review research literature and analyze complex engineering problems reaching substantiated conclusions with consideration for sustainable development. (WK1 to WK4)",
  },
  {
    number: "PO 3",
    title: "Design/Development of Solutions",
    desc: "Design creative solutions for complex engineering problems and design/develop systems/components/processes to meet identified needs with consideration for the public health and safety, whole-life cost, net zero carbon, culture, society and environment as required. (WK5)",
  },
  {
    number: "PO 4",
    title: "Conduct Investigations of Complex Problems",
    desc: "Conduct investigations of complex engineering problems using research-based knowledge including design of experiments, modelling, analysis & interpretation of data to provide valid conclusions. (WK8)",
  },
  {
    number: "PO 5",
    title: "The Engineer Tool Usage",
    desc: "Create, select and apply appropriate techniques, resources and modern engineering & IT tools, including prediction and modelling recognizing their limitations to solve complex engineering problems. (WK2 and WK6)",
  },
  {
    number: "PO 6",
    title: "The Engineer and The World",
    desc: "Analyze and evaluate societal and environmental aspects while solving complex engineering problems for its impact on sustainability with reference to economy, health, safety, legal framework, culture and environment. (WK1, WK5, and WK7)",
  },
  {
    number: "PO 7",
    title: "Ethics",
    desc: "Apply ethical principles and commit to professional ethics, human values, diversity and inclusion; adhere to national & international laws. (WK9)",
  },
  {
    number: "PO 8",
    title: "Individual and Collaborative Team Work",
    desc: "Function effectively as an individual, and as a member or leader in diverse/multi-disciplinary teams.",
  },
  {
    number: "PO 9",
    title: "Communication",
    desc: "Communicate effectively and inclusively within the engineering community and society at large, such as being able to comprehend and write effective reports and design documentation, make effective presentations considering cultural, language, and learning differences.",
  },
  {
    number: "PO 10",
    title: "Project Management and Finance",
    desc: "Apply knowledge and understanding of engineering management principles and economic decision-making and apply these to one's own work, as a member and leader in a team, and to manage projects and in multidisciplinary environments.",
  },
  {
    number: "PO 11",
    title: "Life-Long Learning",
    desc: "Recognize the need for, and have the preparation and ability for i) independent and life-long learning ii) adaptability to new and emerging technologies and iii) critical thinking in the broadest context of technological change. (WK8)",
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
    title: "Deep Learning",
    icon: Globe,
    desc: "Convolutional and recurrent architectures, representation learning, GPU-accelerated model training, and real-world deployment.",
  },
  {
    index: "03",
    title: "Big Data & Cloud Infrastructure",
    icon: Database,
    desc: "Distributed computing architectures, high-performance data engineering, and enterprise cloud data pipelines.",
  },
  {
    index: "04",
    title: "Natural Language Processing & GenAI",
    icon: Cpu,
    desc: "Transformer architectures, large language models (LLMs), semantic analysis, and conversational AI agents.",
  },
];

const STATS = [
  { value: 120, suffix: "", label: "Annual Student Intake", meta: "EXPANDED 2024–25" },
  { value: 480, suffix: "+", label: "Total Active Students", meta: "ALL COHORTS" },
  { value: 24, suffix: "+", label: "Faculty & Lab Researchers", meta: "AI & DS DEPT" },
];

export default function AboutOverviewPage() {
  return (
    <div className="flex flex-col">
      {/* 1. About Department (All 3 Paragraphs) over top black-to-blue half-radial dome */}
      <section data-theme="dark" className="w-full overflow-hidden text-white">
        <ScrollTextReveal
          tone="dark"
          badge="ABOUT DEPARTMENT"
          showProgressRule
          text="The Department of Artificial Intelligence & Data Science (AI&DS) was established in 2021 with an initial intake of 60 students. In recognition of the growing demand for AI professionals and the department's steady academic progress, the intake was expanded to 120 students from the Academic Year 2024–25."
          className="!pb-8 md:!pb-10"
        />

        <div className="max-w-[920px] pb-8 md:pb-10 space-y-4 text-[16px] md:text-[18px] text-white/92 leading-[1.6]">
          <CopyReveal>
            The Department of Artificial Intelligence &amp; Data Science (AI&amp;DS) is committed to
            providing quality education in Artificial Intelligence, Machine Learning, Data Science,
            Deep Learning, Computer Vision, and emerging technologies through an industry-oriented
            curriculum that combines strong theoretical foundations with practical learning.
          </CopyReveal>
          <CopyReveal delay={0.1}>
            Supported by modern laboratories and a team of qualified, dedicated faculty members, the
            department fosters innovation, research, technical excellence, and holistic student
            development. Students actively participate in projects, internships, workshops, seminars,
            hackathons, coding competitions, certification programs, and research activities.
          </CopyReveal>
        </div>
      </section>

      {/* 2. Unboxed Blueprint Metrics Strip */}
      <section
        data-theme="dark"
        className="w-full grid grid-cols-1 sm:grid-cols-3 border-t border-b border-dotted border-white/25"
      >
        {STATS.map((stat, idx) => (
          <div
            key={stat.label}
            className={`relative px-6 sm:px-8 py-8 md:py-10 flex flex-col justify-between gap-3 ${
              idx < STATS.length - 1
                ? "border-b sm:border-b-0 sm:border-r border-dotted border-white/25"
                : ""
            }`}
          >
            <span
              aria-hidden="true"
              className="absolute top-0 left-0 w-[6px] h-[6px] bg-white"
            />
            <CopyReveal as="div" delay={idx * 0.05} className="flex flex-col justify-between gap-3 h-full">
            <span className="font-mono text-[10.5px] uppercase tracking-[1.5px] text-white/90">
              {stat.meta}
            </span>
            <div
              className="font-sans font-normal text-white tracking-[-0.04em] leading-none"
              style={{ fontSize: "clamp(42px, 5vw, 64px)" }}
            >
              <AnimatedCounter value={stat.value} suffix={stat.suffix} />
            </div>
            <div className="font-mono text-[11px] uppercase tracking-[1.3px] text-[#eaf0f6]/90">
              {stat.label}
            </div>
            </CopyReveal>
          </div>
        ))}
      </section>

      {/* 3. Vision & Mission Blueprint Grid */}
      <section
        data-theme="light"
        className="w-full grid grid-cols-1 md:grid-cols-12 text-[#05080f]"
      >
        <div className="md:col-span-6 px-6 sm:px-8 md:px-10 py-9 md:py-12 border-b md:border-b-0 md:border-r border-dotted border-[#0a1426]/20">
          <div className="font-mono text-[11px] font-bold uppercase tracking-[1.6px] text-[#05080f] mb-5 flex items-center gap-2">
            <span className="w-[5px] h-[5px] bg-[#05080f]" aria-hidden="true" />
            DEPARTMENT VISION
          </div>
          <ScrollTextReveal
            variant="inline"
            tone="light"
            text="“To develop professionals in Artificial Intelligence & Data Science Engineering who are socially responsible to meet the needs of society and industries.”"
            textClassName="font-sans font-normal text-[#05080f] tracking-[-0.025em] leading-[1.2] text-[clamp(22px,2.3vw,32px)]"
          />
        </div>

        <div className="md:col-span-6 px-6 sm:px-8 md:px-10 py-9 md:py-12">
          <div className="font-mono text-[11px] font-bold uppercase tracking-[1.6px] text-[#05080f] mb-5 flex items-center gap-2">
            <span className="w-[5px] h-[5px] bg-[#05080f]" aria-hidden="true" />
            DEPARTMENT MISSION
          </div>
          <ul className="space-y-4 text-[15px] md:text-[16px] text-[#05080f] leading-[1.6]">
            <li className="flex items-start gap-3">
              <span className="font-mono text-[11px] text-[#05080f] font-bold mt-1 shrink-0">
                01
              </span>
              <ScrollTextReveal
                variant="inline"
                tone="light"
                className="flex-1 min-w-0"
                text="To offer a strong base knowledge through theory, hands-on lab experience, and the use of the latest technology."
                textClassName="text-[15px] md:text-[16px] text-[#05080f] leading-[1.6] font-normal"
              />
            </li>
            <li className="flex items-start gap-3">
              <span className="font-mono text-[11px] text-[#05080f] font-bold mt-1 shrink-0">
                02
              </span>
              <ScrollTextReveal
                variant="inline"
                tone="light"
                className="flex-1 min-w-0"
                text="To offer a platform for engaging with professionals from the industry."
                textClassName="text-[15px] md:text-[16px] text-[#05080f] leading-[1.6] font-normal"
              />
            </li>
            <li className="flex items-start gap-3">
              <span className="font-mono text-[11px] text-[#05080f] font-bold mt-1 shrink-0">
                03
              </span>
              <ScrollTextReveal
                variant="inline"
                tone="light"
                className="flex-1 min-w-0"
                text="To inculcate social awareness through co-curricular and extracurricular activities."
                textClassName="text-[15px] md:text-[16px] text-[#05080f] leading-[1.6] font-normal"
              />
            </li>
          </ul>
        </div>
      </section>

      {/* 4. 3D Emblem Centerpiece pinned dead-center between both mirrored half-radial domes */}
      <section
        data-theme="light"
        data-medallion-band
        className="relative w-full flex items-center justify-center overflow-hidden py-2 md:py-3"
      >
        <ShaidsMedallion3D />
      </section>

      {/* 5. Core Technical Domains (Left Rail + 4-Column Unboxed Blueprint Grid) */}
      <section
        data-theme="light"
        className="w-full grid grid-cols-1 lg:grid-cols-12 border-b border-dotted border-[#0a1426]/20 py-9 md:py-12 text-[#05080f]"
      >
        <CopyReveal as="div" className="lg:col-span-3 px-6 sm:px-8 pb-6 lg:pb-0">
          <h2 className="font-sans text-2xl md:text-[28px] font-normal tracking-[-0.03em] text-[#05080f]">
            Core Domains
          </h2>
        </CopyReveal>

        <div className="lg:col-span-9 px-6 sm:px-8 lg:px-0 lg:pr-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8">
          {DOMAINS.map((dom, idx) => {
            const Icon = dom.icon;
            return (
              <CopyReveal
                as="div"
                delay={idx * 0.05}
                key={dom.title}
                className="relative pt-4 border-t border-dotted border-[#0a1426]/25 flex flex-col gap-2.5"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-[-3px] left-0 w-[6px] h-[6px] bg-[#05080f]"
                />
                <div className="flex items-center justify-between text-[#05080f]">
                  <span className="font-mono text-[11px] font-bold tracking-[1.4px]">
                    {dom.index}
                  </span>
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>
                <h3 className="font-sans text-[19px] font-medium tracking-[-0.02em] leading-snug text-[#05080f]">
                  {dom.title}
                </h3>
                <p className="text-[15px] text-[#05080f] leading-[1.55]">
                  {dom.desc}
                </p>
              </CopyReveal>
            );
          })}
        </div>
      </section>

      {/* 6. PEOs & PSOs Blueprint Columns */}
      <section
        data-theme="dark"
        className="w-full grid grid-cols-1 lg:grid-cols-12 border-b border-dotted border-white/25"
      >
        <div className="lg:col-span-6 px-6 sm:px-8 md:px-10 py-9 md:py-12 border-b lg:border-b-0 lg:border-r border-dotted border-white/25 space-y-5">
          <CopyReveal as="div" className="space-y-1.5">
            <h2 className="font-sans text-2xl md:text-[28px] font-normal tracking-[-0.03em] text-white">
              Program Educational Objectives (PEOs)
            </h2>
            <p className="text-[15px] text-[#eaf0f6]/90 leading-relaxed">
              After successful completion of the program, the graduates will be able to:
            </p>
          </CopyReveal>
          <div className="divide-y divide-dotted divide-white/20">
            {PEOS.map((peo, idx) => (
              <CopyReveal as="div" delay={idx * 0.05} key={peo.number} className="py-4 first:pt-2 space-y-1">
                <span className="font-mono text-[11px] font-bold tracking-[1.4px] text-[#dcebff]">
                  {peo.number}
                </span>
                <h3 className="font-sans text-[18.5px] font-medium text-white">
                  {peo.title}
                </h3>
                <p className="text-[15px] text-[#eaf0f6]/90 leading-[1.55]">
                  {peo.desc}
                </p>
              </CopyReveal>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 px-6 sm:px-8 md:px-10 py-9 md:py-12 space-y-5">
          <CopyReveal as="div">
            <h2 className="font-sans text-2xl md:text-[28px] font-normal tracking-[-0.03em] text-white">
              Program Specific Outcomes (PSOs)
            </h2>
          </CopyReveal>
          <div className="divide-y divide-dotted divide-white/20">
            {PSOS.map((pso, idx) => (
              <CopyReveal as="div" delay={idx * 0.05} key={pso.number} className="py-4 first:pt-2 space-y-1">
                <span className="font-mono text-[11px] font-bold tracking-[1.4px] text-[#dcebff]">
                  {pso.number}
                </span>
                <h3 className="font-sans text-[18.5px] font-medium text-white">
                  {pso.title}
                </h3>
                <p className="text-[15px] text-[#eaf0f6]/90 leading-[1.55]">
                  {pso.desc}
                </p>
              </CopyReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Program Outcomes (PO 1 – PO 11) */}
      <section
        data-theme="dark"
        className="w-full px-6 sm:px-8 md:px-10 py-9 md:py-12 border-b border-dotted border-white/25 space-y-7"
      >
        <CopyReveal as="div" className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <h2 className="font-sans text-2xl md:text-[28px] font-normal tracking-[-0.03em] text-white">
            Program Outcomes (POs)
          </h2>
          <p className="font-mono text-[11px] uppercase tracking-[1.4px] text-white/85">
            11 Graduate Attributes (PO 1 – PO 11)
          </p>
        </CopyReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
          {POS.map((po, idx) => (
            <CopyReveal
              as="div"
              delay={(idx % 2) * 0.05}
              key={po.number}
              className={`relative pt-4 border-t border-dotted border-white/25 space-y-1 ${
                idx === POS.length - 1 ? "md:col-span-2" : ""
              }`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-[-3px] left-0 w-[6px] h-[6px] bg-white"
              />
              <span className="font-mono text-[11px] font-bold tracking-[1.4px] text-[#dcebff]">
                {po.number}
              </span>
              <h3 className="font-sans text-[18.5px] font-medium text-white">
                {po.title}
              </h3>
              <p className="text-[15px] text-[#eaf0f6]/90 leading-[1.55]">
                {po.desc}
              </p>
            </CopyReveal>
          ))}
        </div>
      </section>

      {/* 8. Closing Scroll-Scrubbed Statement */}
      <div className="w-full px-6 sm:px-8 md:px-10 pt-8 pb-12 md:pb-14">
        <ScrollTextReveal
          tone="dark"
          text="SHAIDS is shaped by students and mentors building the AI & Data Science community at ACPCE. Our focus is curiosity, engineering rigor, ethics, and real-world impact."
        />
      </div>
    </div>
  );
}
