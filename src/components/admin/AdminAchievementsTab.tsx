"use client";

import { useState } from "react";
import { Award, Code2, Edit3, Plus, Trash2, Trophy } from "lucide-react";
import { toast } from "sonner";
import {
  useContent,
  type AcademicYear,
  type DomainAwardItem,
  type HighlightItem,
  type NptelItem,
  type ProjectItem,
  type TopperItem,
} from "@/context/content-context";
import { generateUUID } from "@/lib/supabase";
import { useCurrentAcademicYear } from "@/lib/use-academic-year";
import { buildCommitteeYears, validateOptionalUrl } from "@/lib/utils";
import {
  AdminModalShell,
  ConfirmDeleteDialog,
  CropImageField,
  GalleryBatchField,
} from "./AdminMediaFields";
import AdminPreviewFrame from "./AdminPreviewFrame";

const DEFAULT_PROJECT_IMAGE =
  "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80";
const DEFAULT_HIGHLIGHT_IMAGE =
  "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1200&q=80";

type ProjectModalState = Partial<ProjectItem> & { rawTeam?: string; rawTechStack?: string };
type DeleteTarget = { label: string; action: () => Promise<void> } | null;

export default function AdminAchievementsTab() {
  const {
    projects,
    nptel,
    highlights,
    toppers,
    domainAwards,
    saveProject,
    deleteProject,
    saveNptel,
    deleteNptel,
    saveHighlight,
    deleteHighlight,
    saveTopper,
    deleteTopper,
    saveDomainAward,
    deleteDomainAward,
  } = useContent();

  const currentYear = useCurrentAcademicYear();
  const projectYearOptions = buildCommitteeYears(
    currentYear,
    projects.map((p) => p.academicYear)
  );
  const nptelYearOptions = buildCommitteeYears(
    currentYear,
    nptel.map((n) => n.academicYear)
  );
  const highlightYearOptions = buildCommitteeYears(
    currentYear,
    highlights.map((h) => h.academicYear)
  );

  const [projectModal, setProjectModal] = useState<ProjectModalState | null>(null);
  const [nptelModal, setNptelModal] = useState<Partial<NptelItem> | null>(null);
  const [highlightModal, setHighlightModal] = useState<Partial<HighlightItem> | null>(null);
  const [topperModal, setTopperModal] = useState<Partial<TopperItem> | null>(null);
  const [awardModal, setAwardModal] = useState<Partial<DomainAwardItem> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);

  const openProjectModal = (proj?: ProjectItem) => {
    if (!proj) {
      setProjectModal({ gallery: [], academicYear: currentYear, rawTeam: "", rawTechStack: "" });
      return;
    }
    setProjectModal({
      ...proj,
      rawTeam: proj.team.join(", "),
      rawTechStack: proj.techStack.join(", "),
    });
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectModal?.title?.trim() || !projectModal.abstract?.trim()) {
      toast.error("Project Title and Abstract are required!");
      return;
    }
    if (
      !validateOptionalUrl(projectModal.image) ||
      !validateOptionalUrl(projectModal.github) ||
      !validateOptionalUrl(projectModal.demo)
    ) {
      toast.error("Project URLs must start with https://, http://, or /.");
      return;
    }

    await saveProject({
      id: projectModal.id || generateUUID(),
      title: projectModal.title.trim(),
      category: projectModal.category || "Healthcare & Deep Learning",
      abstract: projectModal.abstract.trim(),
      advisor: projectModal.advisor || "Prof. Suriya Kala A. V.",
      team: (projectModal.rawTeam || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      techStack: (projectModal.rawTechStack || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      image: projectModal.image || DEFAULT_PROJECT_IMAGE,
      gallery: projectModal.gallery || [],
      github: projectModal.github || "",
      demo: projectModal.demo || "",
      academicYear: (projectModal.academicYear || currentYear) as AcademicYear,
    });
    setProjectModal(null);
  };

  const handleSaveNptel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nptelModal?.name?.trim() || !nptelModal.course?.trim()) {
      toast.error("Name and Course are required!");
      return;
    }

    await saveNptel({
      id: nptelModal.id || generateUUID(),
      name: nptelModal.name.trim(),
      course: nptelModal.course.trim(),
      cert: nptelModal.cert || "NPTEL Elite",
      score: nptelModal.score || "85%",
      year: nptelModal.year || (nptelModal.isFaculty ? "Faculty Member" : "TE AI & DS"),
      isFaculty: Boolean(nptelModal.isFaculty),
      academicYear: (nptelModal.academicYear || currentYear) as AcademicYear,
    });
    setNptelModal(null);
  };

  const handleSaveHighlight = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!highlightModal?.title?.trim() || !highlightModal.description?.trim()) {
      toast.error("Title and Description are required!");
      return;
    }
    if (!validateOptionalUrl(highlightModal.image)) {
      toast.error("Highlight image URL must start with https://, http://, or /.");
      return;
    }

    await saveHighlight({
      id: highlightModal.id || generateUUID(),
      title: highlightModal.title.trim(),
      category: highlightModal.category || "National Level Hackathon",
      achievement: highlightModal.achievement || "",
      team: highlightModal.team || "Department Team",
      location: highlightModal.location || "National Center",
      date: highlightModal.date || "2026",
      description: highlightModal.description.trim(),
      image: highlightModal.image || DEFAULT_HIGHLIGHT_IMAGE,
      gallery: highlightModal.gallery || [],
      academicYear: (highlightModal.academicYear || currentYear) as AcademicYear,
    });
    setHighlightModal(null);
  };

  const handleSaveTopper = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topperModal?.name?.trim() || !topperModal.sgpa?.trim()) {
      toast.error("Name and SGPA are required!");
      return;
    }

    await saveTopper({
      id: topperModal.id || generateUUID(),
      semType: topperModal.semType || "Even",
      yearBatch: topperModal.yearBatch || "SE",
      rank: topperModal.rank || "Rank 1",
      name: topperModal.name.trim(),
      sgpa: topperModal.sgpa.trim(),
    });
    setTopperModal(null);
  };

  const handleSaveAward = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!awardModal?.title?.trim() || !awardModal.recipient?.trim()) {
      toast.error("Award Title and Recipient are required!");
      return;
    }

    await saveDomainAward({
      id: awardModal.id || generateUUID(),
      title: awardModal.title.trim(),
      recipient: awardModal.recipient.trim(),
      domain: awardModal.domain || "AI & Data Innovation",
    });
    setAwardModal(null);
  };

  return (
    <div className="space-y-16">
      <AdminPreviewFrame
        label="LIVE /ABOUT/ACHIEVEMENTS PORTAL PREVIEW"
        href="/about/achievements"
        hrefLabel="VIEW ACHIEVEMENTS"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                num: "01",
                eyebrow: "SWAYAM NPTEL",
                title: "NPTEL Certifications",
                count: `${nptel.length} RECORDS`,
                bg: "bg-gradient-to-br from-amber-500/[0.16] via-[#131d31]/80 to-[#061229]/90",
                pin: "bg-amber-400",
                icon: Award,
                accent: "text-amber-300",
              },
              {
                num: "02",
                eyebrow: "COMPETITION VICTORIES",
                title: "National & Intercollegiate Highlights",
                count: `${highlights.length} RECORDS`,
                bg: "bg-gradient-to-br from-cyan-500/[0.16] via-[#0c2138]/80 to-[#061229]/90",
                pin: "bg-cyan-400",
                icon: Trophy,
                accent: "text-cyan-300",
              },
              {
                num: "03",
                eyebrow: "STUDENT INNOVATIONS",
                title: "Best Capstone Projects",
                count: `${projects.length} PROJECTS`,
                bg: "bg-gradient-to-br from-lime-500/[0.16] via-[#10232b]/80 to-[#061229]/90",
                pin: "bg-lime-400",
                icon: Code2,
                accent: "text-lime-300",
              },
            ].map((portal) => {
              const Icon = portal.icon;
              return (
                <div
                  key={portal.num}
                  className={`relative p-4 border-t border-dotted border-white/25 flex flex-col justify-between gap-4 ${portal.bg}`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] ${portal.pin}`}
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span className={`font-mono text-[10px] font-semibold uppercase tracking-[1.2px] ${portal.accent}`}>
                      {portal.num} · {portal.eyebrow}
                    </span>
                    <Icon className={`w-4 h-4 ${portal.accent}`} aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-sans text-[16px] font-medium text-white leading-snug">
                      {portal.title}
                    </h3>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-[1.2px] text-white/75 tabular-nums">
                      {portal.count}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-dotted border-white/20 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[10.5px] uppercase tracking-[1.2px] text-[#eaf0f6]/85 tabular-nums">
            <span>ACADEMIC TOPPERS: {toppers.length}</span>
            <span>DOMAIN &amp; SPECIAL AWARDS: {domainAwards.length}</span>
          </div>
        </div>
      </AdminPreviewFrame>

      {/* 1. Best Capstone Projects */}
      <section className="space-y-6">
        <div className="flex justify-between items-center gap-4">
          <div className="mono-small text-[#0e76ff] font-bold">
            1. BEST CAPSTONE PROJECTS ({projects.length})
          </div>
          <button
            type="button"
            onClick={() => openProjectModal()}
            className="px-4 py-2 bg-[#0e76ff] hover:bg-[#0062df] text-white font-mono text-xs font-bold flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> ADD PROJECT
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {projects.map((p) => (
            <div
              key={p.id}
              className="card-frosted p-6 border border-white/10 flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="mono-small text-[#0e76ff] text-[10px] mb-1">{p.category}</div>
                <h3 className="text-xl font-bold font-sans text-white">{p.title}</h3>
                <p className="text-xs text-[#a3a3a3] mt-1 line-clamp-2">{p.abstract}</p>
              </div>
              <div className="pt-4 border-t border-[#262626] flex justify-between font-mono text-xs">
                <button
                  type="button"
                  onClick={() => openProjectModal(p)}
                  className="text-[#0e76ff] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" /> EDIT
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDeleteTarget({ label: p.title, action: () => deleteProject(p.id) })
                  }
                  className="text-red-400 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> DELETE
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. NPTEL Achievers & Faculty */}
      <section className="space-y-6 pt-8 border-t border-[#262626]">
        <div className="flex justify-between items-center gap-4">
          <div className="mono-small text-[#0e76ff] font-bold">
            2. NPTEL ACHIEVERS &amp; FACULTY ({nptel.length})
          </div>
          <button
            type="button"
            onClick={() =>
              setNptelModal({
                cert: "NPTEL Elite",
                score: "85%",
                year: "TE AI & DS",
                academicYear: currentYear,
                isFaculty: false,
              })
            }
            className="px-4 py-2 bg-[#0e76ff] hover:bg-[#0062df] text-white font-mono text-xs font-bold flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> ADD NPTEL RECORD
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {nptel.map((n) => (
            <div
              key={n.id}
              className="card-frosted p-6 border border-white/10 flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="mono-small text-[#0e76ff] text-[10px] mb-1">
                  {n.isFaculty ? "FACULTY" : "STUDENT"} &bull; {n.year}
                </div>
                <h3 className="text-xl font-bold font-sans text-white">{n.name}</h3>
                <p className="text-xs text-[#a3a3a3] mt-1">{n.course}</p>
                <div className="text-xs font-mono text-white mt-2">
                  {n.cert} ({n.score})
                </div>
              </div>
              <div className="pt-4 border-t border-[#262626] flex justify-between font-mono text-xs">
                <button
                  type="button"
                  onClick={() => setNptelModal(n)}
                  className="text-[#0e76ff] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" /> EDIT
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDeleteTarget({ label: n.name, action: () => deleteNptel(n.id) })
                  }
                  className="text-red-400 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> DELETE
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. National & Intercollegiate Highlights */}
      <section className="space-y-6 pt-8 border-t border-[#262626]">
        <div className="flex justify-between items-center gap-4">
          <div className="mono-small text-[#0e76ff] font-bold">
            3. NATIONAL &amp; INTERCOLLEGIATE HIGHLIGHTS ({highlights.length})
          </div>
          <button
            type="button"
            onClick={() =>
              setHighlightModal({ gallery: [], date: "2026", academicYear: currentYear })
            }
            className="px-4 py-2 bg-[#0e76ff] hover:bg-[#0062df] text-white font-mono text-xs font-bold flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> ADD HIGHLIGHT
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {highlights.map((h) => (
            <div
              key={h.id}
              className="card-frosted p-6 border border-white/10 flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="mono-small text-[#0e76ff] text-[10px] mb-1">
                  {h.category} &bull; {h.date}
                </div>
                <h3 className="text-xl font-bold font-sans text-white">{h.title}</h3>
                <p className="text-xs text-[#a3a3a3] mt-1 line-clamp-2">{h.description}</p>
              </div>
              <div className="pt-4 border-t border-[#262626] flex justify-between font-mono text-xs">
                <button
                  type="button"
                  onClick={() => setHighlightModal(h)}
                  className="text-[#0e76ff] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" /> EDIT
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDeleteTarget({ label: h.title, action: () => deleteHighlight(h.id) })
                  }
                  className="text-red-400 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> DELETE
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Academic Toppers */}
      <section className="space-y-6 pt-8 border-t border-[#262626]">
        <div className="flex justify-between items-center gap-4">
          <div className="mono-small text-[#0e76ff] font-bold">
            4. ACADEMIC TOPPERS ({toppers.length})
          </div>
          <button
            type="button"
            onClick={() => setTopperModal({ semType: "Even", yearBatch: "SE", rank: "Rank 1" })}
            className="px-4 py-2 bg-[#0e76ff] hover:bg-[#0062df] text-white font-mono text-xs font-bold flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> ADD TOPPER RECORD
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {toppers.map((t) => (
            <div
              key={t.id}
              className="card-frosted p-6 border border-white/10 flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="mono-small text-[#0e76ff] text-[10px] mb-1">
                  {t.rank} &bull; {t.yearBatch} ({t.semType} Sem)
                </div>
                <h3 className="text-xl font-bold font-sans text-white">{t.name}</h3>
                <div className="text-sm font-mono text-[#a3a3a3] mt-1">{t.sgpa}</div>
              </div>
              <div className="pt-4 border-t border-[#262626] flex justify-between font-mono text-xs">
                <button
                  type="button"
                  onClick={() => setTopperModal(t)}
                  className="text-[#0e76ff] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" /> EDIT
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDeleteTarget({ label: t.name, action: () => deleteTopper(t.id) })
                  }
                  className="text-red-400 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> DELETE
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Student Domain Excellence Awards */}
      <section className="space-y-6 pt-8 border-t border-[#262626]">
        <div className="flex justify-between items-center gap-4">
          <div className="mono-small text-[#0e76ff] font-bold">
            5. DOMAIN EXCELLENCE AWARDS ({domainAwards.length})
          </div>
          <button
            type="button"
            onClick={() => setAwardModal({ domain: "AI & Data Innovation" })}
            className="px-4 py-2 bg-[#0e76ff] hover:bg-[#0062df] text-white font-mono text-xs font-bold flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> ADD DOMAIN AWARD
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {domainAwards.map((a) => (
            <div
              key={a.id}
              className="card-frosted p-6 border border-white/10 flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="mono-small text-[#0e76ff] text-[10px] mb-1">{a.domain}</div>
                <h3 className="text-xl font-bold font-sans text-white">{a.title}</h3>
                <div className="text-xs font-mono text-[#a3a3a3] mt-1">{a.recipient}</div>
              </div>
              <div className="pt-4 border-t border-[#262626] flex justify-between font-mono text-xs">
                <button
                  type="button"
                  onClick={() => setAwardModal(a)}
                  className="text-[#0e76ff] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" /> EDIT
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDeleteTarget({ label: a.title, action: () => deleteDomainAward(a.id) })
                  }
                  className="text-red-400 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> DELETE
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Project Modal */}
      <AdminModalShell
        isOpen={Boolean(projectModal)}
        title={projectModal?.id ? "Edit Capstone Project" : "Add Capstone Project"}
        onClose={() => setProjectModal(null)}
        onSubmit={(e) => void handleSaveProject(e)}
        submitLabel="SAVE PROJECT"
      >
        {projectModal && (
          <>
            <CropImageField
              label="PROJECT BANNER (16:9)"
              value={projectModal.image || ""}
              onChange={(url) => setProjectModal({ ...projectModal, image: url })}
              aspectRatio={16 / 9}
            />
            <div>
              <label className="block text-[#a3a3a3] mb-1">TITLE *</label>
              <input
                type="text"
                required
                value={projectModal.title || ""}
                onChange={(e) => setProjectModal({ ...projectModal, title: e.target.value })}
                className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[#a3a3a3] mb-1">CATEGORY</label>
                <input
                  type="text"
                  value={projectModal.category || ""}
                  onChange={(e) => setProjectModal({ ...projectModal, category: e.target.value })}
                  placeholder="Healthcare & Deep Learning"
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-[#a3a3a3] mb-1">FACULTY ADVISOR</label>
                <input
                  type="text"
                  value={projectModal.advisor || ""}
                  onChange={(e) => setProjectModal({ ...projectModal, advisor: e.target.value })}
                  placeholder="Prof. Suriya Kala A. V."
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-[#a3a3a3] mb-1">ACADEMIC YEAR</label>
                <select
                  value={projectModal.academicYear || currentYear}
                  onChange={(e) =>
                    setProjectModal({
                      ...projectModal,
                      academicYear: e.target.value as AcademicYear,
                    })
                  }
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                >
                  {projectYearOptions.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-[#a3a3a3] mb-1">TEAM MEMBERS (COMMA-SEPARATED)</label>
              <input
                type="text"
                value={projectModal.rawTeam || ""}
                onChange={(e) => setProjectModal({ ...projectModal, rawTeam: e.target.value })}
                className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-[#a3a3a3] mb-1">TECH STACK (COMMA-SEPARATED)</label>
              <input
                type="text"
                value={projectModal.rawTechStack || ""}
                onChange={(e) =>
                  setProjectModal({ ...projectModal, rawTechStack: e.target.value })
                }
                className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[#a3a3a3] mb-1">GITHUB URL</label>
                <input
                  type="text"
                  value={projectModal.github || ""}
                  onChange={(e) => setProjectModal({ ...projectModal, github: e.target.value })}
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-[#a3a3a3] mb-1">DEMO URL</label>
                <input
                  type="text"
                  value={projectModal.demo || ""}
                  onChange={(e) => setProjectModal({ ...projectModal, demo: e.target.value })}
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
            </div>
            <div>
              <label className="block text-[#a3a3a3] mb-1">ABSTRACT *</label>
              <textarea
                required
                value={projectModal.abstract || ""}
                onChange={(e) => setProjectModal({ ...projectModal, abstract: e.target.value })}
                className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2 h-24"
              />
            </div>
            <GalleryBatchField
              label="PROJECT SCREENSHOTS"
              images={projectModal.gallery || []}
              onChange={(imgs) => setProjectModal({ ...projectModal, gallery: imgs })}
            />
          </>
        )}
      </AdminModalShell>

      {/* NPTEL Modal */}
      <AdminModalShell
        isOpen={Boolean(nptelModal)}
        title={nptelModal?.id ? "Edit NPTEL Record" : "Add NPTEL Record"}
        onClose={() => setNptelModal(null)}
        onSubmit={(e) => void handleSaveNptel(e)}
        submitLabel="SAVE NPTEL RECORD"
      >
        {nptelModal && (
          <>
            <div>
              <label className="block text-[#a3a3a3] mb-1">NAME *</label>
              <input
                type="text"
                required
                value={nptelModal.name || ""}
                onChange={(e) => setNptelModal({ ...nptelModal, name: e.target.value })}
                className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-[#a3a3a3] mb-1">COURSE *</label>
              <input
                type="text"
                required
                value={nptelModal.course || ""}
                onChange={(e) => setNptelModal({ ...nptelModal, course: e.target.value })}
                className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[#a3a3a3] mb-1">CERTIFICATION</label>
                <input
                  type="text"
                  value={nptelModal.cert || ""}
                  onChange={(e) => setNptelModal({ ...nptelModal, cert: e.target.value })}
                  placeholder="NPTEL Elite"
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-[#a3a3a3] mb-1">SCORE</label>
                <input
                  type="text"
                  value={nptelModal.score || ""}
                  onChange={(e) => setNptelModal({ ...nptelModal, score: e.target.value })}
                  placeholder="85%"
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-[#a3a3a3] mb-1">CLASS / BATCH</label>
                <input
                  type="text"
                  value={nptelModal.year || ""}
                  onChange={(e) => setNptelModal({ ...nptelModal, year: e.target.value })}
                  placeholder="TE AI & DS"
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex items-center gap-2 cursor-pointer text-white">
                <input
                  type="checkbox"
                  checked={Boolean(nptelModal.isFaculty)}
                  onChange={(e) => setNptelModal({ ...nptelModal, isFaculty: e.target.checked })}
                  className="accent-[#0e76ff]"
                />
                Faculty NPTEL Achiever
              </label>
              <div>
                <label className="block text-[#a3a3a3] mb-1">ACADEMIC YEAR</label>
                <select
                  value={nptelModal.academicYear || currentYear}
                  onChange={(e) =>
                    setNptelModal({
                      ...nptelModal,
                      academicYear: e.target.value as AcademicYear,
                    })
                  }
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                >
                  {nptelYearOptions.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </>
        )}
      </AdminModalShell>

      {/* Highlight Modal */}
      <AdminModalShell
        isOpen={Boolean(highlightModal)}
        title={highlightModal?.id ? "Edit Highlight" : "Add Highlight"}
        onClose={() => setHighlightModal(null)}
        onSubmit={(e) => void handleSaveHighlight(e)}
        submitLabel="SAVE HIGHLIGHT"
      >
        {highlightModal && (
          <>
            <div>
              <label className="block text-[#a3a3a3] mb-1">TITLE *</label>
              <input
                type="text"
                required
                value={highlightModal.title || ""}
                onChange={(e) => setHighlightModal({ ...highlightModal, title: e.target.value })}
                className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[#a3a3a3] mb-1">CATEGORY</label>
                <input
                  type="text"
                  value={highlightModal.category || ""}
                  onChange={(e) =>
                    setHighlightModal({ ...highlightModal, category: e.target.value })
                  }
                  placeholder="National Level Hackathon"
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-[#a3a3a3] mb-1">POSITION / OUTCOME</label>
                <input
                  type="text"
                  value={highlightModal.achievement || ""}
                  onChange={(e) =>
                    setHighlightModal({ ...highlightModal, achievement: e.target.value })
                  }
                  placeholder="1st Place / Finalist"
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[#a3a3a3] mb-1">TEAM</label>
                <input
                  type="text"
                  value={highlightModal.team || ""}
                  onChange={(e) => setHighlightModal({ ...highlightModal, team: e.target.value })}
                  placeholder="Department Team"
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-[#a3a3a3] mb-1">LOCATION</label>
                <input
                  type="text"
                  value={highlightModal.location || ""}
                  onChange={(e) =>
                    setHighlightModal({ ...highlightModal, location: e.target.value })
                  }
                  placeholder="National Center"
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-[#a3a3a3] mb-1">DATE</label>
                <input
                  type="text"
                  value={highlightModal.date || ""}
                  onChange={(e) => setHighlightModal({ ...highlightModal, date: e.target.value })}
                  placeholder="2026-03-15 or 2026"
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-[#a3a3a3] mb-1">ACADEMIC YEAR</label>
                <select
                  value={highlightModal.academicYear || currentYear}
                  onChange={(e) =>
                    setHighlightModal({
                      ...highlightModal,
                      academicYear: e.target.value as AcademicYear,
                    })
                  }
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                >
                  {highlightYearOptions.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <CropImageField
              label="HIGHLIGHT IMAGE (16:9)"
              value={highlightModal.image || ""}
              onChange={(url) => setHighlightModal({ ...highlightModal, image: url })}
              aspectRatio={16 / 9}
            />
            <div>
              <label className="block text-[#a3a3a3] mb-1">DESCRIPTION *</label>
              <textarea
                required
                value={highlightModal.description || ""}
                onChange={(e) =>
                  setHighlightModal({ ...highlightModal, description: e.target.value })
                }
                className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2 h-24"
              />
            </div>
            <GalleryBatchField
              label="ACCOLADE GALLERY"
              images={highlightModal.gallery || []}
              onChange={(imgs) => setHighlightModal({ ...highlightModal, gallery: imgs })}
            />
          </>
        )}
      </AdminModalShell>

      {/* Topper Modal */}
      <AdminModalShell
        isOpen={Boolean(topperModal)}
        title={topperModal?.id ? "Edit Topper Record" : "Add Topper Record"}
        onClose={() => setTopperModal(null)}
        onSubmit={(e) => void handleSaveTopper(e)}
        submitLabel="SAVE TOPPER"
      >
        {topperModal && (
          <>
            <div>
              <label className="block text-[#a3a3a3] mb-1">STUDENT NAME *</label>
              <input
                type="text"
                required
                value={topperModal.name || ""}
                onChange={(e) => setTopperModal({ ...topperModal, name: e.target.value })}
                className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[#a3a3a3] mb-1">SGPA *</label>
                <input
                  type="text"
                  required
                  value={topperModal.sgpa || ""}
                  onChange={(e) => setTopperModal({ ...topperModal, sgpa: e.target.value })}
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-[#a3a3a3] mb-1">RANK</label>
                <input
                  type="text"
                  value={topperModal.rank || ""}
                  onChange={(e) => setTopperModal({ ...topperModal, rank: e.target.value })}
                  placeholder="Rank 1"
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[#a3a3a3] mb-1">YEAR / BATCH *</label>
                <select
                  value={topperModal.yearBatch || "SE"}
                  onChange={(e) =>
                    setTopperModal({
                      ...topperModal,
                      yearBatch: e.target.value as "SE" | "TE" | "BE",
                    })
                  }
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                >
                  <option value="SE">SE</option>
                  <option value="TE">TE</option>
                  <option value="BE">BE</option>
                </select>
              </div>
              <div>
                <label className="block text-[#a3a3a3] mb-1">SEMESTER TYPE *</label>
                <select
                  value={topperModal.semType || "Even"}
                  onChange={(e) =>
                    setTopperModal({ ...topperModal, semType: e.target.value as "Odd" | "Even" })
                  }
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                >
                  <option value="Even">Even Semester</option>
                  <option value="Odd">Odd Semester</option>
                </select>
              </div>
            </div>
          </>
        )}
      </AdminModalShell>

      {/* Domain Award Modal */}
      <AdminModalShell
        isOpen={Boolean(awardModal)}
        title={awardModal?.id ? "Edit Domain Award" : "Add Domain Award"}
        onClose={() => setAwardModal(null)}
        onSubmit={(e) => void handleSaveAward(e)}
        submitLabel="SAVE AWARD"
      >
        {awardModal && (
          <>
            <div>
              <label className="block text-[#a3a3a3] mb-1">AWARD TITLE *</label>
              <input
                type="text"
                required
                value={awardModal.title || ""}
                onChange={(e) => setAwardModal({ ...awardModal, title: e.target.value })}
                className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-[#a3a3a3] mb-1">RECIPIENT *</label>
              <input
                type="text"
                required
                value={awardModal.recipient || ""}
                onChange={(e) => setAwardModal({ ...awardModal, recipient: e.target.value })}
                className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-[#a3a3a3] mb-1">DOMAIN</label>
              <input
                type="text"
                value={awardModal.domain || ""}
                onChange={(e) => setAwardModal({ ...awardModal, domain: e.target.value })}
                placeholder="AI & Data Innovation"
                className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
              />
            </div>
          </>
        )}
      </AdminModalShell>

      <ConfirmDeleteDialog
        targetLabel={deleteTarget?.label || null}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (deleteTarget) await deleteTarget.action();
        }}
      />
    </div>
  );
}
