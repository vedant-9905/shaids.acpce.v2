"use client";

import Link from "next/link";
import { ArrowLeft, Award, GraduationCap } from "lucide-react";
import { AcademicYearSelector, FutureYearAnnouncement } from "@/components/AcademicYearSelector";
import { useContent } from "@/context/content-context";
import { useCurrentAcademicYear } from "@/lib/use-academic-year";
import { useQueryParam } from "@/lib/use-query-param";
import {
  buildCommitteeYears,
  normalizeAcademicYear,
  resolveDefaultAcademicYear,
  resolveLatestPopulatedAcademicYear,
} from "@/lib/utils";

export default function NptelClient() {
  const { nptel } = useContent();
  const currentYear = useCurrentAcademicYear();
  const [manualYear, setManualYear] = useQueryParam("year");

  const years = buildCommitteeYears(
    currentYear,
    nptel.map((n) => n.academicYear)
  );
  const latestPopulatedYear = resolveLatestPopulatedAcademicYear(nptel, currentYear);
  const effectiveYear = manualYear ?? resolveDefaultAcademicYear(nptel, currentYear);
  const yearNptel = nptel.filter(
    (item) => normalizeAcademicYear(item.academicYear) === effectiveYear
  );

  const studentAchievers = yearNptel.filter((item) => !item.isFaculty);
  const facultyAchievers = yearNptel.filter((item) => Boolean(item.isFaculty));

  return (
    <div className="pt-12 md:pt-16 pb-16 space-y-12">
      <div className="pb-10 md:pb-12 border-b border-dotted border-white/[0.16]">
        <Link
          href="/about/achievements"
          className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[1.2px] text-[#8a98ab] hover:text-white transition-colors mb-6 focus-visible:outline-none focus-visible:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          BACK TO ACHIEVEMENTS HUB
        </Link>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-5">
          <div>
            <h1
              className="font-sans font-normal tracking-[-0.04em] leading-[1.02] text-white"
              style={{ fontSize: "clamp(2rem, 4.8vw, 3.5rem)" }}
            >
              NPTEL Elite Certifications
            </h1>
            <p className="mt-4 text-[17px] md:text-[19px] text-[#b9cde6]/80 max-w-3xl leading-[1.45]">
              SWAYAM NPTEL National Level Certifications earned by our students and faculty members.
            </p>
          </div>
          <AcademicYearSelector
            years={years}
            selectedYear={effectiveYear}
            onSelect={setManualYear}
          />
        </div>
      </div>

      {nptel.length > 0 && yearNptel.length === 0 ? (
        <FutureYearAnnouncement
          selectedYear={effectiveYear}
          latestPopulatedYear={latestPopulatedYear}
          itemLabel="NPTEL certifications"
          onJumpToLatest={setManualYear}
        />
      ) : (
        <>

      {/* Student NPTEL Achievers */}
      <section className="space-y-6">
        <div className="mono-small text-[#0e76ff] font-bold flex items-center gap-2">
          <GraduationCap className="w-4 h-4" />
          STUDENT NPTEL ACHIEVERS ({studentAchievers.length})
        </div>

        {studentAchievers.length === 0 ? (
          <div className="card-frosted p-8 border border-white/10 text-center font-mono text-xs text-[#a3a3a3]">
            No student certification records recorded yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {studentAchievers.map((item) => (
              <div
                key={item.id}
                className="card-frosted p-6 border border-white/10 has-pin has-pin--light flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="mono-small text-[10px] text-[#0e76ff] font-bold">{item.year}</span>
                    {item.cert && (
                      <span className="mono-small bg-[#0e76ff]/20 text-[#0e76ff] border border-[#0e76ff]/30 px-2 py-0.5 text-[10px]">
                        {item.cert}
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl font-bold font-sans text-white">{item.name}</h2>
                  <p className="text-xs text-[#a3a3a3] leading-relaxed">Course: {item.course}</p>
                </div>
                {item.score && (
                  <div className="pt-3 border-t border-[#262626] font-mono text-xs text-white flex items-center justify-between">
                    <span className="text-[#a3a3a3]">SCORE</span>
                    <span className="font-bold text-[#0e76ff]">{item.score}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Faculty NPTEL Achievers */}
      {facultyAchievers.length > 0 && (
        <section className="space-y-6">
          <div className="mono-small text-[#0e76ff] font-bold flex items-center gap-2">
            <Award className="w-4 h-4" />
            FACULTY NPTEL ACHIEVERS ({facultyAchievers.length})
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {facultyAchievers.map((item) => (
              <div
                key={item.id}
                className="card-frosted p-6 border border-white/10 has-pin has-pin--light flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="mono-small text-[10px] text-[#0e76ff] font-bold">
                      {item.year || "Faculty Member"}
                    </span>
                    {item.cert && (
                      <span className="mono-small bg-[#0e76ff]/20 text-[#0e76ff] border border-[#0e76ff]/30 px-2 py-0.5 text-[10px]">
                        {item.cert}
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl font-bold font-sans text-white">{item.name}</h2>
                  <p className="text-xs text-[#a3a3a3] leading-relaxed">Course: {item.course}</p>
                </div>
                {item.score && (
                  <div className="pt-3 border-t border-[#262626] font-mono text-xs text-white flex items-center justify-between">
                    <span className="text-[#a3a3a3]">SCORE</span>
                    <span className="font-bold text-[#0e76ff]">{item.score}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
        </>
      )}
    </div>
  );
}
