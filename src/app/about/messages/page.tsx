import type { Metadata } from "next";
import Image from "next/image";
import { Quote, Shield, UserCheck, Users } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Leadership Messages",
  description:
    "Messages from the Principal, Head of Department, and SHAIDS Student Committee leadership at ACPCE.",
  path: "/about/messages",
});

const LEADERSHIP_MESSAGES = [
  {
    title: "Principal's Message",
    name: "Dr. Sawata R. Deore",
    role: "Principal, ACPCE (BE, ME, PhD Tech.)",
    badge: "Institutional Leadership",
    photo: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80",
    icon: Shield,
    quote:
      "Our Main Aim is to Create, Nurture and Shape Technical Professionals with Skills to face the ever changing social, economical and technical landscape of our country. We provide high-end undergraduate Education and Research Opportunities in new Frontiers of Engineering and Technology. We provide opportunities for Students to Interact with Experts from the Industry through Guest Lectures, Industrial Visits and Vocational Training (Internships). We have excellent Faculty, State-of-the-art infrastructure and Laboratories. Spacious campus, digital library and peaceful atmosphere ensures that learning becomes a wonderful Experience.",
  },
  {
    title: "Head of Department (HoD) Message",
    name: "Mrs. Shilpali Bansu",
    role: "Head of Department & Assistant Professor, AI & DS",
    badge: "Academic Leadership",
    photo: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80",
    icon: UserCheck,
    quote:
      "Welcome to the Department of Artificial Intelligence and Data Science at A. C. Patil College of Engineering. Our department is dedicated to nurturing innovative thinkers, skilled data engineers, and ethical AI professionals. Through cutting-edge laboratory training, industry collaborations, research publications, and annual publications like our departmental magazine SIGMOID, we showcase the remarkable achievements and technical excellence of our students and faculty. I invite you to explore our vibrant department and join us in shaping a smarter, data-driven future.",
  },
  {
    title: "Student Committee President's Message",
    name: "Mihir Gosavi",
    role: "President, SHAIDS Student Committee",
    badge: "Student President",
    photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80",
    icon: Users,
    quote:
      "Leading the SHAIDS student body has been an incredible journey. Our objective is to build an inspiring platform for technical excellence, research collaborations, hackathons, and vibrant events like Vectors, Kurukshetra, and Rhythms.",
  },
  {
    title: "Student Committee Vice President's Message",
    name: "Tanay Kotian",
    role: "Vice-President, SHAIDS Student Committee",
    badge: "Student Vice President",
    photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80",
    icon: Users,
    quote:
      "As Vice President, my focus was on seamless event execution, workshop organization, and fostering student welfare across all batches in AI & DS.",
  },
];

export default function AboutMessagesPage() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      {LEADERSHIP_MESSAGES.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.name}
            className="card-frosted p-8 border border-white/10 has-pin has-pin--light space-y-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex justify-between items-center mb-6">
                <span className="mono-small bg-[#0e76ff] text-white px-2.5 py-1 text-xs">
                  {item.badge.toUpperCase()}
                </span>
                <Icon className="w-6 h-6 text-[#0e76ff]" />
              </div>

              <div className="flex items-center gap-4 mb-4">
                <div className="relative w-14 h-14 shrink-0 border border-[#262626] bg-[#080d1a] overflow-hidden">
                  <Image
                    src={item.photo}
                    alt={item.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <h2 className="text-xl font-bold font-sans text-white">{item.name}</h2>
                  <div className="text-xs font-mono text-[#0e76ff] mt-0.5">{item.role}</div>
                  <div className="text-[11px] font-mono text-[#a3a3a3] mt-0.5">{item.title}</div>
                </div>
              </div>

              <div className="relative pt-4 border-t border-[#262626]">
                <Quote className="w-8 h-8 text-[#0e76ff]/20 absolute -top-3 -left-2" />
                <p className="text-sm text-[#a3a3a3] leading-relaxed italic pl-6 font-sans">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
