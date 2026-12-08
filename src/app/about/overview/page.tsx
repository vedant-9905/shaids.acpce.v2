import type { Metadata } from "next";
import Image from "next/image";
import {
  BookOpen,
  Brain,
  Building2,
  Compass,
  Cpu,
  Database,
  Globe,
  ShieldCheck,
  Target,
} from "lucide-react";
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
    title: "Machine Learning & Neural Networks",
    icon: Brain,
    desc: "Supervised, unsupervised, reinforcement learning algorithms, neural network design, and automated MLOps pipelines.",
  },
  {
    title: "Big Data & Cloud Infrastructure",
    icon: Database,
    desc: "Distributed computing architectures, high-performance data engineering, and enterprise cloud data pipelines.",
  },
  {
    title: "Natural Language Processing & GenAI",
    icon: Cpu,
    desc: "Transformer architectures, large language models (LLMs), semantic analysis, and conversational AI agents.",
  },
  {
    title: "Computer Vision & Edge Computing",
    icon: Globe,
    desc: "Real-time image classification, object detection (YOLOv8), pose estimation, and micro-controller edge deployment.",
  },
];

export default function AboutOverviewPage() {
  return (
    <div className="space-y-16">
      {/* Intro Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 card-frosted p-8 border border-white/10 has-pin has-pin--light">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#0e76ff]/20 text-[#0e76ff] border border-[#0e76ff]/30">
                <Building2 className="w-5 h-5" />
              </div>
              <span className="mono-small text-[#0e76ff] font-bold">ESTABLISHED 2021</span>
            </div>
            <div className="relative w-10 h-10 shrink-0">
              <Image
                src="/images/shaids-logo.png"
                alt="SHAIDS Emblem"
                fill
                sizes="40px"
                className="object-contain"
              />
            </div>
          </div>

          <h2 className="text-3xl font-bold font-sans mb-4">About the Department</h2>
          <div className="space-y-4 text-[#a3a3a3] text-sm leading-relaxed">
            <p>
              The Department of Artificial Intelligence &amp; Data Science (AI&amp;DS) was established in{" "}
              <strong className="text-white">2021</strong> with an initial intake of 60 students. In
              recognition of the growing demand for AI professionals and the department&apos;s steady academic
              progress, the intake was expanded to <strong className="text-white">120 students</strong> from
              the Academic Year <strong className="text-white">2024–25</strong>.
            </p>
            <p>
              The department is committed to providing quality education in Artificial Intelligence, Machine
              Learning, Data Science, Deep Learning, Computer Vision, and emerging technologies through an
              industry-oriented curriculum that combines strong theoretical foundations with practical
              learning.
            </p>
            <p>
              Supported by modern laboratories and a team of qualified, dedicated faculty members, the
              department fosters innovation, research, technical excellence, and holistic student
              development. Students actively participate in projects, internships, workshops, seminars,
              hackathons, coding competitions, certification programs, and research activities.
            </p>
          </div>
        </div>

        {/* Statistics Card */}
        <div className="card-frosted p-8 border border-white/10 has-pin has-pin--light flex flex-col justify-between">
          <div>
            <span className="mono-small text-[#0e76ff] font-bold block mb-4">DEPARTMENT STATS</span>
            <div className="space-y-6">
              <div>
                <div className="text-4xl font-bold font-sans text-white">120</div>
                <div className="text-xs font-mono text-[#a3a3a3] uppercase mt-1">Annual Student Intake</div>
              </div>
              <div className="border-t border-[#262626] pt-4">
                <div className="text-4xl font-bold font-sans text-white">480+</div>
                <div className="text-xs font-mono text-[#a3a3a3] uppercase mt-1">Total Active Students</div>
              </div>
              <div className="border-t border-[#262626] pt-4">
                <div className="text-4xl font-bold font-sans text-white">24+</div>
                <div className="text-xs font-mono text-[#a3a3a3] uppercase mt-1">
                  Faculty &amp; Lab Researchers
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Vision & Mission */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="card-frosted p-8 border border-[#0e76ff]/40 bg-[#061122] has-pin has-pin--light">
          <Target className="w-8 h-8 text-[#0e76ff] mb-6" />
          <h3 className="text-2xl font-bold font-sans mb-3 text-white">Department Vision</h3>
          <p className="text-[#a3a3a3] text-base leading-relaxed italic">
            &ldquo;To develop professionals in Artificial Intelligence &amp; Data Science Engineering who are
            socially responsible to meet the needs of society and industries.&rdquo;
          </p>
        </div>

        <div className="card-frosted p-8 border border-white/10 has-pin has-pin--light">
          <Compass className="w-8 h-8 text-[#0e76ff] mb-6" />
          <h3 className="text-2xl font-bold font-sans mb-3 text-white">Department Mission</h3>
          <ul className="text-[#a3a3a3] text-sm leading-relaxed space-y-3 font-medium">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 bg-[#0e76ff] mt-2 shrink-0" />
              <span>
                To offer a strong base knowledge through theory, hands-on lab experience, and the use of the
                latest technology.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 bg-[#0e76ff] mt-2 shrink-0" />
              <span>To offer a platform for engaging with professionals from the industry.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 bg-[#0e76ff] mt-2 shrink-0" />
              <span>To inculcate social awareness through co-curricular and extracurricular activities.</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Core Domains */}
      <div>
        <div className="mono-small text-[#0e76ff] font-bold mb-6">CORE TECHNICAL DOMAINS</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {DOMAINS.map((dom) => {
            const Icon = dom.icon;
            return (
              <div key={dom.title} className="card-frosted p-6 border border-white/10 has-pin has-pin--light">
                <Icon className="w-6 h-6 text-[#0e76ff] mb-4" />
                <h4 className="font-bold text-lg font-sans mb-2 text-white">{dom.title}</h4>
                <p className="text-xs text-[#a3a3a3] leading-relaxed">{dom.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* PEOs & PSOs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="card-frosted p-8 border border-white/10 has-pin has-pin--light space-y-6">
          <h3 className="text-2xl font-bold font-sans text-white flex items-center gap-3">
            <BookOpen className="w-6 h-6 text-[#0e76ff]" />
            Program Educational Objectives (PEOs)
          </h3>
          <div className="space-y-4">
            {PEOS.map((peo) => (
              <div key={peo.number} className="p-4 bg-[#080d1a] border border-[#262626] space-y-1">
                <span className="mono-small text-[#0e76ff] font-bold">{peo.number}</span>
                <h4 className="font-bold text-sm text-white">{peo.title}</h4>
                <p className="text-xs text-[#a3a3a3] leading-relaxed">{peo.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card-frosted p-8 border border-white/10 has-pin has-pin--light space-y-6">
          <h3 className="text-2xl font-bold font-sans text-white flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-[#0e76ff]" />
            Program Specific Outcomes (PSOs)
          </h3>
          <div className="space-y-4">
            {PSOS.map((pso) => (
              <div key={pso.number} className="p-4 bg-[#080d1a] border border-[#262626] space-y-1">
                <span className="mono-small text-[#0e76ff] font-bold">{pso.number}</span>
                <h4 className="font-bold text-sm text-white">{pso.title}</h4>
                <p className="text-xs text-[#a3a3a3] leading-relaxed">{pso.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
