"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Edit3,
  FileSpreadsheet,
  GripVertical,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { BLUE_GRID_GRADIENT, PortraitBackdrop } from "@/components/PortraitBackdrop";
import {
  useContent,
  type AcademicYear,
  type StaffMember,
  type TeamMember,
} from "@/context/content-context";
import { generateUUID } from "@/lib/supabase";
import { useCurrentAcademicYear } from "@/lib/use-academic-year";
import { buildCommitteeYears, normalizeAcademicYear, validateOptionalUrl } from "@/lib/utils";
import { AdminModalShell, ConfirmDeleteDialog, CropImageField } from "./AdminMediaFields";
import { BulkCommitteeImportModal } from "./BulkCommitteeImportModal";
import AdminPreviewFrame from "./AdminPreviewFrame";

function moveItem<T>(list: T[], fromIndex: number, toIndex: number): T[] {
  if (fromIndex === toIndex || toIndex < 0 || toIndex >= list.length) return list;
  const copy = [...list];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}

type TeamModalState = Partial<TeamMember> & { rawSkills?: string; rawAchievements?: string };
type StaffModalState = Partial<StaffMember> & { rawExpertise?: string };

export function AdminTeamTab() {
  const { team, saveTeamMember, deleteTeamMember, reorderTeamMembers } = useContent();
  const currentYear = useCurrentAcademicYear();
  const yearOptions = buildCommitteeYears(
    currentYear,
    team.map((m) => m.academicYear)
  );
  const [yearFilter, setYearFilter] = useState<string>("All");
  const [modal, setModal] = useState<TeamModalState | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TeamMember | null>(null);
  const [dragMemberId, setDragMemberId] = useState<string | null>(null);

  const visibleTeam =
    yearFilter === "All"
      ? team
      : team.filter((m) => normalizeAcademicYear(m.academicYear) === yearFilter);

  const reorderByRecordIds = (sourceId: string, targetId: string) => {
    const fromFullIndex = team.findIndex((m) => m.id === sourceId);
    const toFullIndex = team.findIndex((m) => m.id === targetId);
    if (fromFullIndex === -1 || toFullIndex === -1 || fromFullIndex === toFullIndex) return;
    void reorderTeamMembers(moveItem(team, fromFullIndex, toFullIndex));
  };

  const openModal = (member?: TeamMember) => {
    if (!member) {
      setModal({
        graduation_year: "2026",
        category: "Core Committee",
        academicYear: "2026-27",
        rawSkills: "",
        rawAchievements: "",
      });
      return;
    }
    setModal({
      ...member,
      rawSkills: (member.skills || []).join(", "),
      rawAchievements: (member.achievements || []).join(", "),
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modal?.name?.trim() || !modal.role?.trim() || !modal.academicYear?.trim()) {
      toast.error("Name, Role, and Committee Year are required!");
      return;
    }
    if (
      !validateOptionalUrl(modal.image_url) ||
      !validateOptionalUrl(modal.github) ||
      !validateOptionalUrl(modal.linkedin) ||
      !validateOptionalUrl(modal.instagram)
    ) {
      toast.error("Profile & social URLs must start with https://, http://, or /.");
      return;
    }

    await saveTeamMember({
      id: modal.id || generateUUID(),
      name: modal.name.trim(),
      role: modal.role.trim(),
      category: modal.category || "Core Committee",
      image_url: modal.image_url || "",
      graduation_year: modal.graduation_year || "2026",
      email: modal.email || "",
      github: modal.github || "",
      linkedin: modal.linkedin || "",
      instagram: modal.instagram || "",
      bio: modal.bio || "",
      skills: (modal.rawSkills || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      achievements: (modal.rawAchievements || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      academicYear: (modal.academicYear || "2026-27") as AcademicYear,
    });
    setModal(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <div className="mono-small text-[#0e76ff] font-bold">
            MANAGE STUDENT COMMITTEE ({visibleTeam.length})
          </div>
          <p className="text-xs font-mono text-[#a3a3a3] mt-1">
            Drag cards or use arrows to update public display order.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 bg-[#080d1a] border border-[#262626] p-1 font-mono text-[11px]">
            <button
              type="button"
              onClick={() => setYearFilter("All")}
              className={`px-2.5 py-1 cursor-pointer ${
                yearFilter === "All" ? "bg-[#0e76ff] text-white font-bold" : "text-[#a3a3a3]"
              }`}
            >
              ALL
            </button>
            {yearOptions.map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => setYearFilter(yr)}
                className={`px-2.5 py-1 cursor-pointer ${
                  yearFilter === yr ? "bg-[#0e76ff] text-white font-bold" : "text-[#a3a3a3]"
                }`}
              >
                {yr}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setBulkOpen(true)}
            className="px-4 py-2 border border-[#0e76ff]/50 bg-[#080d1a] hover:bg-[#0e76ff]/20 text-white font-mono text-xs font-bold flex items-center gap-2 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#0e76ff]" /> BULK CSV / SHEET
          </button>
          <button
            type="button"
            onClick={() => openModal()}
            className="px-4 py-2 bg-[#0e76ff] hover:bg-[#0062df] text-white font-mono text-xs font-bold flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> ADD COMMITTEE MEMBER
          </button>
        </div>
      </div>

      {visibleTeam[0] && (
        <AdminPreviewFrame
          label="LIVE /TEAM CARD PREVIEW (FIRST VISIBLE MEMBER)"
          href="/team"
          hrefLabel="VIEW /TEAM"
        >
          <div className="max-w-[210px] flex flex-col">
            <div
              className="relative w-full aspect-[3/4] overflow-hidden"
              style={{ background: BLUE_GRID_GRADIENT }}
            >
              {visibleTeam[0].image_url && (
                <Image
                  src={visibleTeam[0].image_url}
                  alt={visibleTeam[0].name}
                  fill
                  sizes="210px"
                  unoptimized={visibleTeam[0].image_url.startsWith("data:")}
                  className="relative z-10 object-cover object-top grayscale contrast-105 brightness-105"
                />
              )}
              <PortraitBackdrop tone="blue-grid" />
            </div>
            <div className="pt-3.5">
              <h3 className="font-sans text-[17px] font-medium tracking-[-0.02em] leading-snug text-white">
                {visibleTeam[0].name}
              </h3>
              <p className="font-mono text-[10px] font-medium uppercase tracking-[1.2px] text-[#9aa9bc] mt-1 line-clamp-2">
                {visibleTeam[0].role}
              </p>
              <div className="pt-3.5 inline-flex items-center gap-[2px]">
                <span className="h-[32px] px-3.5 bg-[#1a2029] text-white font-mono text-[10px] font-semibold uppercase tracking-[1.2px] flex items-center">
                  VIEW PROFILE
                </span>
                <span className="w-[32px] h-[32px] bg-[#1a2029] text-white flex items-center justify-center">
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </div>
            </div>
          </div>
        </AdminPreviewFrame>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {visibleTeam.map((m, idx) => (
          <div
            key={m.id}
            draggable
            onDragStart={() => setDragMemberId(m.id)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (dragMemberId && dragMemberId !== m.id) {
                reorderByRecordIds(dragMemberId, m.id);
              }
              setDragMemberId(null);
            }}
            className="card-frosted p-6 border border-white/10 flex flex-col justify-between space-y-4 cursor-grab active:cursor-grabbing"
          >
            <div className="flex items-start gap-4">
              <div className="relative w-14 h-14 shrink-0 border border-[#262626] bg-[#080d1a] overflow-hidden">
                {m.image_url && (
                  <Image
                    src={m.image_url}
                    alt={m.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                    unoptimized={m.image_url.startsWith("data:")}
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="mono-small text-[#0e76ff] text-[10px] mb-1">
                  #{idx + 1} &bull; {m.category || "Core Committee"}
                </div>
                <h3 className="text-lg font-bold font-sans text-white truncate">{m.name}</h3>
                <div className="text-xs font-mono text-[#a3a3a3] truncate">{m.role}</div>
              </div>
              <GripVertical className="w-4 h-4 text-[#a3a3a3] shrink-0" />
            </div>

            <div className="pt-4 border-t border-[#262626] flex items-center justify-between gap-2 font-mono text-xs">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => {
                    const prev = visibleTeam[idx - 1];
                    if (prev) reorderByRecordIds(m.id, prev.id);
                  }}
                  className="p-1.5 border border-[#262626] text-[#a3a3a3] hover:text-white disabled:opacity-30 cursor-pointer"
                  aria-label={`Move ${m.name} up`}
                >
                  <ChevronUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === visibleTeam.length - 1}
                  onClick={() => {
                    const next = visibleTeam[idx + 1];
                    if (next) reorderByRecordIds(m.id, next.id);
                  }}
                  className="p-1.5 border border-[#262626] text-[#a3a3a3] hover:text-white disabled:opacity-30 cursor-pointer"
                  aria-label={`Move ${m.name} down`}
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => openModal(m)}
                  className="text-[#0e76ff] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" /> EDIT
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(m)}
                  className="text-red-400 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> DELETE
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <AdminModalShell
        isOpen={Boolean(modal)}
        title={modal?.id ? "Edit Committee Member" : "Add Committee Member"}
        onClose={() => setModal(null)}
        onSubmit={(e) => void handleSave(e)}
        submitLabel="SAVE MEMBER"
      >
        {modal && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[#a3a3a3] mb-1">NAME *</label>
                <input
                  type="text"
                  required
                  value={modal.name || ""}
                  onChange={(e) => setModal({ ...modal, name: e.target.value })}
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-[#a3a3a3] mb-1">ROLE *</label>
                <input
                  type="text"
                  required
                  value={modal.role || ""}
                  onChange={(e) => setModal({ ...modal, role: e.target.value })}
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[#a3a3a3] mb-1">CATEGORY</label>
                <select
                  value={modal.category || "Core Committee"}
                  onChange={(e) => setModal({ ...modal, category: e.target.value })}
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                >
                  <option value="Core Committee">Core Committee</option>
                  <option value="Tech Team">Tech Team</option>
                  <option value="Operations">Operations</option>
                </select>
              </div>
              <div>
                <label className="block text-[#a3a3a3] mb-1">COMMITTEE YEAR *</label>
                <select
                  value={modal.academicYear || currentYear}
                  onChange={(e) =>
                    setModal({ ...modal, academicYear: e.target.value as AcademicYear })
                  }
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                >
                  {yearOptions.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[#a3a3a3] mb-1">GRADUATION YEAR</label>
                <input
                  type="text"
                  value={modal.graduation_year || ""}
                  onChange={(e) => setModal({ ...modal, graduation_year: e.target.value })}
                  placeholder="2026"
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
            </div>

            <CropImageField
              label="PORTRAIT PHOTO (3:4 PORTRAIT)"
              value={modal.image_url || ""}
              onChange={(url) => setModal({ ...modal, image_url: url })}
              aspectRatio={3 / 4}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[#a3a3a3] mb-1">EMAIL</label>
                <input
                  type="email"
                  value={modal.email || ""}
                  onChange={(e) => setModal({ ...modal, email: e.target.value })}
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-[#a3a3a3] mb-1">GITHUB URL</label>
                <input
                  type="text"
                  value={modal.github || ""}
                  onChange={(e) => setModal({ ...modal, github: e.target.value })}
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-[#a3a3a3] mb-1">LINKEDIN URL</label>
                <input
                  type="text"
                  value={modal.linkedin || ""}
                  onChange={(e) => setModal({ ...modal, linkedin: e.target.value })}
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-[#a3a3a3] mb-1">INSTAGRAM URL</label>
                <input
                  type="text"
                  value={modal.instagram || ""}
                  onChange={(e) => setModal({ ...modal, instagram: e.target.value })}
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#a3a3a3] mb-1">SKILLS (COMMA-SEPARATED)</label>
              <input
                type="text"
                value={modal.rawSkills || ""}
                onChange={(e) => setModal({ ...modal, rawSkills: e.target.value })}
                className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-[#a3a3a3] mb-1">ACHIEVEMENTS (COMMA-SEPARATED)</label>
              <input
                type="text"
                value={modal.rawAchievements || ""}
                onChange={(e) => setModal({ ...modal, rawAchievements: e.target.value })}
                className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-[#a3a3a3] mb-1">BIO</label>
              <textarea
                value={modal.bio || ""}
                onChange={(e) => setModal({ ...modal, bio: e.target.value })}
                className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2 h-20"
              />
            </div>
          </>
        )}
      </AdminModalShell>

      <ConfirmDeleteDialog
        targetLabel={deleteTarget?.name || null}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (deleteTarget) await deleteTeamMember(deleteTarget.id);
        }}
      />

      {bulkOpen && (
        <BulkCommitteeImportModal
          defaultAcademicYear={currentYear}
          onSaveMember={saveTeamMember}
          onClose={() => setBulkOpen(false)}
        />
      )}
    </div>
  );
}

export function AdminStaffTab() {
  const { staff, saveStaffMember, deleteStaffMember, reorderStaffMembers } = useContent();
  const [modal, setModal] = useState<StaffModalState | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StaffMember | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const openModal = (member?: StaffMember) => {
    if (!member) {
      setModal({
        designation: "Assistant Professor",
        department: "Artificial Intelligence & Data Science",
        rawExpertise: "",
      });
      return;
    }
    setModal({
      ...member,
      rawExpertise: (member.expertise || []).join(", "),
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modal?.name?.trim() || !modal.designation?.trim()) {
      toast.error("Name and Designation are required!");
      return;
    }
    if (!validateOptionalUrl(modal.image_url)) {
      toast.error("Portrait URL must start with https://, http://, or /.");
      return;
    }

    await saveStaffMember({
      id: modal.id || generateUUID(),
      name: modal.name.trim(),
      designation: modal.designation.trim(),
      department: modal.department || "Artificial Intelligence & Data Science",
      qualification: modal.qualification || "",
      image_url: modal.image_url || "",
      email: modal.email || "",
      bio: modal.bio || "",
      expertise: (modal.rawExpertise || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setModal(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <div className="mono-small text-[#0e76ff] font-bold">
            MANAGE FACULTY DIRECTORY ({staff.length})
          </div>
          <p className="text-xs font-mono text-[#a3a3a3] mt-1">
            Drag cards or use arrows to update public display order.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openModal()}
          className="px-4 py-2 bg-[#0e76ff] hover:bg-[#0062df] text-white font-mono text-xs font-bold flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> ADD FACULTY MEMBER
        </button>
      </div>

      {staff[0] && (
        <AdminPreviewFrame
          label="LIVE /STAFF CARD PREVIEW (FIRST FACULTY MEMBER)"
          href="/staff"
          hrefLabel="VIEW /STAFF"
        >
          <div className="max-w-[210px] flex flex-col">
            <div
              className="relative w-full aspect-[3/4] overflow-hidden"
              style={{ background: BLUE_GRID_GRADIENT }}
            >
              {staff[0].image_url && (
                <Image
                  src={staff[0].image_url}
                  alt={staff[0].name}
                  fill
                  sizes="210px"
                  unoptimized={staff[0].image_url.startsWith("data:")}
                  className="relative z-10 object-cover object-top grayscale contrast-105 brightness-105"
                />
              )}
              <PortraitBackdrop tone="blue-grid" />
            </div>
            <div className="pt-3.5">
              <h3 className="font-sans text-[17px] font-medium tracking-[-0.02em] leading-snug text-white">
                {staff[0].name}
              </h3>
              <p className="font-mono text-[10px] font-medium uppercase tracking-[1.2px] text-[#eaf0f6]/90 mt-1 line-clamp-2">
                {staff[0].designation}
              </p>
              <div className="pt-3.5 inline-flex items-center gap-[2px]">
                <span className="h-[32px] px-3.5 bg-[#f3f3f3] text-[#000000] font-mono text-[10px] font-medium uppercase tracking-[1.1px] flex items-center">
                  READ BIO
                </span>
                <span className="w-[32px] h-[32px] bg-[#0e76ff] text-white flex items-center justify-center">
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </div>
            </div>
          </div>
        </AdminPreviewFrame>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {staff.map((s, idx) => (
          <div
            key={s.id}
            draggable
            onDragStart={() => setDragIndex(idx)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (dragIndex !== null && dragIndex !== idx) {
                void reorderStaffMembers(moveItem(staff, dragIndex, idx));
              }
              setDragIndex(null);
            }}
            className="card-frosted p-6 border border-white/10 flex flex-col justify-between space-y-4 cursor-grab active:cursor-grabbing"
          >
            <div className="flex items-start gap-4">
              <div className="relative w-14 h-14 shrink-0 border border-[#262626] bg-[#080d1a] overflow-hidden">
                {s.image_url && (
                  <Image
                    src={s.image_url}
                    alt={s.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                    unoptimized={s.image_url.startsWith("data:")}
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="mono-small text-[#0e76ff] text-[10px] mb-1">#{idx + 1}</div>
                <h3 className="text-lg font-bold font-sans text-white truncate">{s.name}</h3>
                <div className="text-xs font-mono text-[#a3a3a3] truncate">{s.designation}</div>
              </div>
              <GripVertical className="w-4 h-4 text-[#a3a3a3] shrink-0" />
            </div>

            <div className="pt-4 border-t border-[#262626] flex items-center justify-between gap-2 font-mono text-xs">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => void reorderStaffMembers(moveItem(staff, idx, idx - 1))}
                  className="p-1.5 border border-[#262626] text-[#a3a3a3] hover:text-white disabled:opacity-30 cursor-pointer"
                  aria-label={`Move ${s.name} up`}
                >
                  <ChevronUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === staff.length - 1}
                  onClick={() => void reorderStaffMembers(moveItem(staff, idx, idx + 1))}
                  className="p-1.5 border border-[#262626] text-[#a3a3a3] hover:text-white disabled:opacity-30 cursor-pointer"
                  aria-label={`Move ${s.name} down`}
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => openModal(s)}
                  className="text-[#0e76ff] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" /> EDIT
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(s)}
                  className="text-red-400 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> DELETE
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <AdminModalShell
        isOpen={Boolean(modal)}
        title={modal?.id ? "Edit Faculty Member" : "Add Faculty Member"}
        onClose={() => setModal(null)}
        onSubmit={(e) => void handleSave(e)}
        submitLabel="SAVE FACULTY"
      >
        {modal && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[#a3a3a3] mb-1">NAME *</label>
                <input
                  type="text"
                  required
                  value={modal.name || ""}
                  onChange={(e) => setModal({ ...modal, name: e.target.value })}
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-[#a3a3a3] mb-1">DESIGNATION *</label>
                <input
                  type="text"
                  required
                  value={modal.designation || ""}
                  onChange={(e) => setModal({ ...modal, designation: e.target.value })}
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[#a3a3a3] mb-1">QUALIFICATION</label>
                <input
                  type="text"
                  value={modal.qualification || ""}
                  onChange={(e) => setModal({ ...modal, qualification: e.target.value })}
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-[#a3a3a3] mb-1">DEPARTMENT</label>
                <input
                  type="text"
                  value={modal.department || ""}
                  onChange={(e) => setModal({ ...modal, department: e.target.value })}
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
            </div>

            <CropImageField
              label="PORTRAIT PHOTO (3:4 PORTRAIT)"
              value={modal.image_url || ""}
              onChange={(url) => setModal({ ...modal, image_url: url })}
              aspectRatio={3 / 4}
            />

            <div>
              <label className="block text-[#a3a3a3] mb-1">EMAIL</label>
              <input
                type="email"
                value={modal.email || ""}
                onChange={(e) => setModal({ ...modal, email: e.target.value })}
                className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-[#a3a3a3] mb-1">EXPERTISE (COMMA-SEPARATED)</label>
              <input
                type="text"
                value={modal.rawExpertise || ""}
                onChange={(e) => setModal({ ...modal, rawExpertise: e.target.value })}
                className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-[#a3a3a3] mb-1">BIO</label>
              <textarea
                value={modal.bio || ""}
                onChange={(e) => setModal({ ...modal, bio: e.target.value })}
                className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2 h-20"
              />
            </div>
          </>
        )}
      </AdminModalShell>

      <ConfirmDeleteDialog
        targetLabel={deleteTarget?.name || null}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (deleteTarget) await deleteStaffMember(deleteTarget.id);
        }}
      />
    </div>
  );
}
