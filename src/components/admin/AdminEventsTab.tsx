"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowRight, Edit3, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  isEventCompleted,
  useContent,
  type AcademicYear,
  type EventItem,
} from "@/context/content-context";
import { generateUUID } from "@/lib/supabase";
import { useCurrentAcademicYear } from "@/lib/use-academic-year";
import { buildCommitteeYears, formatDisplayDate, validateOptionalUrl } from "@/lib/utils";
import {
  AdminModalShell,
  ConfirmDeleteDialog,
  CropImageField,
  GalleryBatchField,
  PdfBrochureField,
} from "./AdminMediaFields";
import AdminPreviewFrame from "./AdminPreviewFrame";
import { AdminActionButton, AdminSectionHeader } from "./AdminUi";

export default function AdminEventsTab() {
  const { events, saveEvent, deleteEvent } = useContent();
  const currentYear = useCurrentAcademicYear();
  const yearOptions = buildCommitteeYears(
    currentYear,
    events.map((ev) => ev.academicYear)
  );
  const [modal, setModal] = useState<Partial<EventItem> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modal?.title?.trim() || !modal.date?.trim() || !modal.location?.trim()) {
      toast.error("Title, Date, and Location are required!");
      return;
    }
    if (
      !validateOptionalUrl(modal.image_url) ||
      !validateOptionalUrl(modal.brochure_url) ||
      !validateOptionalUrl(modal.registration_url)
    ) {
      toast.error("URLs must start with https://, http://, or /.");
      return;
    }

    await saveEvent({
      id: modal.id || generateUUID(),
      title: modal.title.trim(),
      description: modal.description || "",
      long_description: modal.long_description || "",
      date: modal.date.trim(),
      end_date: modal.end_date || "",
      time: modal.time || "",
      location: modal.location.trim(),
      organizer: modal.organizer || "SHAIDS Team",
      image_url: modal.image_url || "",
      category: modal.category || "Technical Event",
      type: modal.type || "Workshop",
      brochure_url: modal.brochure_url || "",
      registration_url: modal.registration_url || "",
      has_registration: Boolean(modal.has_registration),
      is_past: Boolean(modal.is_past),
      gallery_images: modal.gallery_images || [],
      academicYear: (modal.academicYear || currentYear) as AcademicYear,
    });
    setModal(null);
  };

  const previewEvent =
    events.find((ev) => !isEventCompleted(ev)) ?? events[0] ?? null;

  return (
    <div className="space-y-6">
      <AdminSectionHeader
        title="Events & Sessions"
        count={events.length}
        description="Manage workshops, hackathons, seminars, and industrial visits published on /events."
        actions={
          <AdminActionButton
            label="ADD NEW EVENT"
            icon={<Plus className="w-3.5 h-3.5" aria-hidden="true" />}
            onClick={() =>
              setModal({
                category: "Technical Event",
                type: "Workshop",
                has_registration: true,
                gallery_images: [],
                academicYear: currentYear,
              })
            }
          />
        }
      />

      {previewEvent && (
        <AdminPreviewFrame
          label={`LIVE /EVENTS CARD PREVIEW (${isEventCompleted(previewEvent) ? "PAST HIGHLIGHT" : "FIRST UPCOMING EVENT"})`}
          href="/events"
          hrefLabel="VIEW /EVENTS"
        >
          <div className="max-w-[440px]">
            <div className="relative p-5 bg-white/[0.08] border-t border-dotted border-white/25 flex flex-col justify-between gap-4">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-[-3px] left-0 w-[6px] h-[6px] bg-white"
              />
              <div>
                <div className="flex items-center justify-between gap-3 font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] text-[#eaf0f6]/90">
                  <span>{isEventCompleted(previewEvent) ? "COMPLETED" : previewEvent.type || "TECHNICAL"}</span>
                  <span className="tabular-nums">
                    {formatDisplayDate(previewEvent.date, previewEvent.end_date)}
                  </span>
                </div>
                <h3 className="font-sans text-[19px] font-medium tracking-[-0.02em] leading-snug text-white mt-2">
                  {previewEvent.title}
                </h3>
                <p className="mt-1.5 text-[13.5px] text-[#eaf0f6]/88 leading-relaxed line-clamp-2">
                  {previewEvent.description}
                </p>
                <p className="mt-2 font-mono text-[10.5px] uppercase tracking-[1.2px] text-[#eaf0f6]/80 truncate">
                  {previewEvent.location}
                </p>
              </div>
              <div className="inline-flex items-center gap-[2px] w-fit">
                <span className="h-[34px] px-4 bg-[#f3f3f3] text-[#000000] font-mono text-[11px] font-medium uppercase tracking-[1.1px] flex items-center">
                  {isEventCompleted(previewEvent) ? "READ RECAP" : "DETAILS"}
                </span>
                <span className="w-[34px] h-[34px] bg-[#0e76ff] text-white flex items-center justify-center">
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </div>
            </div>
          </div>
        </AdminPreviewFrame>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {events.map((ev) => {
          const completed = isEventCompleted(ev);
          return (
            <div
              key={ev.id}
              className="card-frosted p-6 border border-white/10 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                {ev.image_url && (
                  <div className="relative w-full aspect-video border border-[#262626] bg-[#080d1a] overflow-hidden">
                    <Image
                      src={ev.image_url}
                      alt={ev.title}
                      fill
                      sizes="360px"
                      className="object-cover"
                      unoptimized={ev.image_url.startsWith("data:")}
                    />
                  </div>
                )}

                <div className="flex flex-wrap justify-between items-center gap-2 text-[10px] font-mono">
                  <span
                    className={`px-2 py-0.5 font-bold ${
                      completed
                        ? "bg-[#262626] text-[#a3a3a3]"
                        : "bg-emerald-500/20 text-emerald-400"
                    }`}
                  >
                    {completed ? "COMPLETED" : "UPCOMING"}
                  </span>
                  <span className="text-[#a3a3a3]">
                    {ev.category || "Technical"} &bull; {ev.type || "Workshop"}
                  </span>
                </div>

                <h3 className="text-xl font-bold font-sans text-white">{ev.title}</h3>
                <div className="text-[11px] font-mono text-[#0e76ff]">
                  {formatDisplayDate(ev.date, ev.end_date)}
                </div>
                <p className="text-[13px] text-[#dce8f8]/78 leading-relaxed line-clamp-2">{ev.description}</p>
              </div>

              <div className="pt-4 border-t border-[#262626] flex items-center justify-between font-mono text-xs">
                <button
                  type="button"
                  onClick={() => setModal(ev)}
                  className="text-[#0e76ff] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" /> EDIT
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(ev)}
                  className="text-red-400 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> DELETE
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <AdminModalShell
        isOpen={Boolean(modal)}
        title={modal?.id ? "Edit Event" : "Add New Event"}
        onClose={() => setModal(null)}
        onSubmit={(e) => void handleSave(e)}
        submitLabel="SAVE EVENT"
      >
        {modal && (
          <>
            <div>
              <label className="block text-[#a3a3a3] mb-1">TITLE *</label>
              <input
                type="text"
                required
                value={modal.title || ""}
                onChange={(e) => setModal({ ...modal, title: e.target.value })}
                className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[#a3a3a3] mb-1">CATEGORY</label>
                <select
                  value={modal.category || "Technical Event"}
                  onChange={(e) => setModal({ ...modal, category: e.target.value })}
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                >
                  <option value="Technical Event">Technical Event</option>
                  <option value="Non-Technical Event">Non-Technical Event</option>
                  <option value="Cultural">Cultural</option>
                  <option value="Industrial Visit">Industrial Visit</option>
                </select>
              </div>
              <div>
                <label className="block text-[#a3a3a3] mb-1">TYPE</label>
                <select
                  value={modal.type || "Workshop"}
                  onChange={(e) => setModal({ ...modal, type: e.target.value })}
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                >
                  <option value="Workshop">Workshop</option>
                  <option value="Seminar">Seminar</option>
                  <option value="Bootcamp">Bootcamp</option>
                  <option value="Hackathon">Hackathon</option>
                  <option value="Cultural">Cultural</option>
                  <option value="Guest Lecture">Guest Lecture</option>
                  <option value="Industrial Visit">Industrial Visit</option>
                </select>
              </div>
              <div>
                <label className="block text-[#a3a3a3] mb-1">ACADEMIC YEAR</label>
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
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[#a3a3a3] mb-1">START DATE *</label>
                <input
                  type="date"
                  required
                  value={modal.date || ""}
                  onChange={(e) => setModal({ ...modal, date: e.target.value })}
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-[#a3a3a3] mb-1">END DATE</label>
                <input
                  type="date"
                  value={modal.end_date || ""}
                  onChange={(e) => setModal({ ...modal, end_date: e.target.value })}
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-[#a3a3a3] mb-1">TIME</label>
                <input
                  type="text"
                  value={modal.time || ""}
                  onChange={(e) => setModal({ ...modal, time: e.target.value })}
                  placeholder="10:00 AM - 4:00 PM"
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[#a3a3a3] mb-1">LOCATION *</label>
                <input
                  type="text"
                  required
                  value={modal.location || ""}
                  onChange={(e) => setModal({ ...modal, location: e.target.value })}
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-[#a3a3a3] mb-1">ORGANIZER</label>
                <input
                  type="text"
                  value={modal.organizer || ""}
                  onChange={(e) => setModal({ ...modal, organizer: e.target.value })}
                  placeholder="SHAIDS Team"
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
            </div>

            <CropImageField
              label="POSTER / BANNER IMAGE (16:9)"
              value={modal.image_url || ""}
              onChange={(url) => setModal({ ...modal, image_url: url })}
              aspectRatio={16 / 9}
            />

            <div>
              <label className="block text-[#a3a3a3] mb-1">SHORT DESCRIPTION</label>
              <textarea
                value={modal.description || ""}
                onChange={(e) => setModal({ ...modal, description: e.target.value })}
                className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2 h-20"
              />
            </div>

            <div>
              <label className="block text-[#a3a3a3] mb-1">DETAILED DESCRIPTION</label>
              <textarea
                value={modal.long_description || ""}
                onChange={(e) => setModal({ ...modal, long_description: e.target.value })}
                className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2 h-24"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <PdfBrochureField
                label="BROCHURE PDF / URL"
                value={modal.brochure_url || ""}
                onChange={(url) => setModal({ ...modal, brochure_url: url })}
              />
              <div>
                <label className="block text-[#a3a3a3] mb-1">REGISTRATION URL</label>
                <input
                  type="text"
                  value={modal.registration_url || ""}
                  onChange={(e) => setModal({ ...modal, registration_url: e.target.value })}
                  placeholder="https://..."
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-white">
                <input
                  type="checkbox"
                  checked={Boolean(modal.has_registration)}
                  onChange={(e) => setModal({ ...modal, has_registration: e.target.checked })}
                  className="accent-[#0e76ff]"
                />
                Open Registration
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-white">
                <input
                  type="checkbox"
                  checked={Boolean(modal.is_past)}
                  onChange={(e) => setModal({ ...modal, is_past: e.target.checked })}
                  className="accent-[#0e76ff]"
                />
                Mark as Past Event
              </label>
            </div>

            <GalleryBatchField
              label="EVENT GALLERY IMAGES"
              images={modal.gallery_images || []}
              onChange={(imgs) => setModal({ ...modal, gallery_images: imgs })}
            />
          </>
        )}
      </AdminModalShell>

      <ConfirmDeleteDialog
        targetLabel={deleteTarget?.title || null}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (deleteTarget) await deleteEvent(deleteTarget.id);
        }}
      />
    </div>
  );
}
