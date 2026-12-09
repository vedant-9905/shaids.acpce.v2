"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Edit3, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import {
  useContent,
  type AcademicYear,
  type FestSubEvent,
} from "@/context/content-context";
import { generateUUID, uploadMediaFile } from "@/lib/supabase";
import { useCurrentAcademicYear } from "@/lib/use-academic-year";
import { buildCommitteeYears, validateOptionalUrl } from "@/lib/utils";
import {
  AdminModalShell,
  ConfirmDeleteDialog,
  CropImageField,
  GalleryBatchField,
} from "./AdminMediaFields";

const DEFAULT_FEST_IMAGE =
  "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80";

export default function AdminFestsTab() {
  const { festSubEvents, festGalleries, saveFestSubEvent, deleteFestSubEvent, saveFestGallery } =
    useContent();
  const currentYear = useCurrentAcademicYear();
  const yearOptions = buildCommitteeYears(
    currentYear,
    festSubEvents.map((s) => s.academicYear)
  );
  const [modal, setModal] = useState<Partial<FestSubEvent> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<FestSubEvent | null>(null);
  const [selectedFest, setSelectedFest] = useState<"vectors" | "kurukshetra" | "rhythms">(
    "vectors"
  );
  const [carouselUrlInput, setCarouselUrlInput] = useState("");
  const [batchUploading, setBatchUploading] = useState(false);
  const [dragPhotoIdx, setDragPhotoIdx] = useState<number | null>(null);

  const handleSaveSubEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modal?.title?.trim()) {
      toast.error("Sub-Event Title is required!");
      return;
    }
    if (!validateOptionalUrl(modal.image)) {
      toast.error("Banner image URL must start with https://, http://, or /.");
      return;
    }

    await saveFestSubEvent({
      id: modal.id || generateUUID(),
      festId: modal.festId || "vectors",
      title: modal.title.trim(),
      organizer: modal.organizer || "SHAIDS Committee",
      winner: modal.winner || "TBD",
      runnerUp: modal.runnerUp || "TBD",
      desc: modal.desc || "",
      detailedInfo: modal.detailedInfo || "",
      image: modal.image || DEFAULT_FEST_IMAGE,
      eventGallery: modal.eventGallery || [],
      academicYear: (modal.academicYear || "2026-27") as AcademicYear,
    });
    setModal(null);
  };

  const activeCarousel = festGalleries[selectedFest] || [];

  const moveCarouselPhoto = (from: number, to: number) => {
    if (from === to || to < 0 || to >= activeCarousel.length) return;
    const copy = [...activeCarousel];
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    void saveFestGallery(selectedFest, copy);
  };

  const handleAddCarouselUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = carouselUrlInput.trim();
    if (!trimmed) return;
    if (!validateOptionalUrl(trimmed)) {
      toast.error("Photo URL must start with https://, http://, or /.");
      return;
    }
    await saveFestGallery(selectedFest, [...activeCarousel, trimmed]);
    setCarouselUrlInput("");
  };

  const handleBatchCarouselUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBatchUploading(true);
    const uploaded: string[] = [];

    try {
      for (const file of Array.from(files)) {
        const url = await uploadMediaFile(file);
        uploaded.push(url);
      }
      await saveFestGallery(selectedFest, [...activeCarousel, ...uploaded]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Batch carousel upload failed.");
      if (uploaded.length > 0) {
        await saveFestGallery(selectedFest, [...activeCarousel, ...uploaded]);
      }
    } finally {
      setBatchUploading(false);
    }
  };

  return (
    <div className="space-y-14">
      {/* Section A: Fest Sub-Events */}
      <section className="space-y-6">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div className="mono-small text-[#0e76ff] font-bold">
            SECTION A — FEST SUB-EVENTS ({festSubEvents.length})
          </div>
          <button
            type="button"
            onClick={() =>
              setModal({
                festId: "vectors",
                eventGallery: [],
                academicYear: "2026-27",
              })
            }
            className="px-4 py-2 bg-[#0e76ff] hover:bg-[#0062df] text-white font-mono text-xs font-bold flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> ADD FEST SUB-EVENT
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {festSubEvents.map((sub) => (
            <div
              key={sub.id}
              className="card-frosted p-6 border border-white/10 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <span className="mono-small bg-[#0e76ff]/20 text-[#0e76ff] border border-[#0e76ff]/30 px-2 py-0.5 text-[10px] font-bold uppercase inline-block">
                  {sub.festId}
                </span>
                <h3 className="text-xl font-bold font-sans text-white">{sub.title}</h3>
                <p className="text-xs text-[#a3a3a3] line-clamp-2">{sub.desc}</p>
                <div className="text-[11px] font-mono text-[#a3a3a3] pt-1">
                  Winner: <span className="text-white">{sub.winner || "TBD"}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-[#262626] flex items-center justify-between font-mono text-xs">
                <button
                  type="button"
                  onClick={() => setModal(sub)}
                  className="text-[#0e76ff] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" /> EDIT
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(sub)}
                  className="text-red-400 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> DELETE
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section B: Fest Gallery Carousel Manager */}
      <section className="card-frosted p-6 md:p-8 border border-white/10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#262626] pb-4">
          <div>
            <div className="mono-small text-[#0e76ff] font-bold">
              SECTION B — FEST GALLERY CAROUSEL MANAGER
            </div>
            <p className="text-xs text-[#a3a3a3] mt-1">
              Manage photos displayed in each flagship fest&apos;s public gallery.
            </p>
          </div>

          <div className="flex gap-2 font-mono text-xs">
            {(["vectors", "kurukshetra", "rhythms"] as const).map((festKey) => (
              <button
                key={festKey}
                type="button"
                onClick={() => setSelectedFest(festKey)}
                className={`px-3.5 py-2 border uppercase cursor-pointer transition-colors ${
                  selectedFest === festKey
                    ? "bg-[#0e76ff] border-[#0e76ff] text-white font-bold"
                    : "bg-[#080d1a] border-[#262626] text-[#a3a3a3] hover:text-white"
                }`}
              >
                {festKey} ({(festGalleries[festKey] || []).length})
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-3 font-mono text-xs">
          <form onSubmit={(e) => void handleAddCarouselUrl(e)} className="flex-1 flex gap-2">
            <input
              type="text"
              value={carouselUrlInput}
              onChange={(e) => setCarouselUrlInput(e.target.value)}
              placeholder="Paste photo URL (https://...)"
              className="flex-1 bg-[#02040a] border border-[#262626] text-white px-3 py-2 focus:outline-none focus:border-[#0e76ff]"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#0e76ff] hover:bg-[#0062df] text-white font-bold cursor-pointer shrink-0"
            >
              + Add to Carousel
            </button>
          </form>

          <label className="px-4 py-2 bg-[#080d1a] border border-[#0e76ff]/40 hover:bg-[#0e76ff] text-white cursor-pointer font-bold inline-flex items-center justify-center gap-2 transition-colors shrink-0">
            <Upload className="w-4 h-4" />
            {batchUploading ? "UPLOADING..." : "Batch Upload Photos"}
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={batchUploading}
              className="hidden"
              onChange={(e) => {
                const selected = e.target.files;
                void handleBatchCarouselUpload(selected).finally(() => {
                  e.target.value = "";
                });
              }}
            />
          </label>
        </div>

        {activeCarousel.length === 0 ? (
          <div className="p-8 border border-dashed border-[#262626] text-center font-mono text-xs text-[#a3a3a3]">
            No photos in {selectedFest.toUpperCase()} gallery yet.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {activeCarousel.map((url, idx) => (
              <div
                key={`${url}-${idx}`}
                draggable
                onDragStart={() => setDragPhotoIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragPhotoIdx !== null && dragPhotoIdx !== idx) {
                    moveCarouselPhoto(dragPhotoIdx, idx);
                  }
                  setDragPhotoIdx(null);
                }}
                className="relative aspect-video border border-[#262626] bg-[#02040a] overflow-hidden cursor-grab active:cursor-grabbing"
              >
                <Image
                  src={url}
                  alt={`${selectedFest} ${idx + 1}`}
                  fill
                  sizes="240px"
                  className="object-cover"
                  unoptimized={url.startsWith("data:")}
                />
                <div className="absolute bottom-2 left-2 flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveCarouselPhoto(idx, idx - 1)}
                    className="p-1 bg-black/80 text-white hover:bg-[#0e76ff] disabled:opacity-30 cursor-pointer"
                    aria-label={`Move ${selectedFest} photo ${idx + 1} left`}
                  >
                    <ChevronLeft className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === activeCarousel.length - 1}
                    onClick={() => moveCarouselPhoto(idx, idx + 1)}
                    className="p-1 bg-black/80 text-white hover:bg-[#0e76ff] disabled:opacity-30 cursor-pointer"
                    aria-label={`Move ${selectedFest} photo ${idx + 1} right`}
                  >
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void saveFestGallery(
                      selectedFest,
                      activeCarousel.filter((_, i) => i !== idx)
                    )
                  }
                  className="absolute top-2 right-2 p-1.5 bg-black/80 text-red-400 hover:bg-red-500 hover:text-white cursor-pointer"
                  aria-label={`Remove ${selectedFest} photo ${idx + 1}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <AdminModalShell
        isOpen={Boolean(modal)}
        title={modal?.id ? "Edit Fest Sub-Event" : "Add Fest Sub-Event"}
        onClose={() => setModal(null)}
        onSubmit={(e) => void handleSaveSubEvent(e)}
        submitLabel="SAVE SUB-EVENT"
      >
        {modal && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[#a3a3a3] mb-1">FEST *</label>
                <select
                  value={modal.festId || "vectors"}
                  onChange={(e) =>
                    setModal({
                      ...modal,
                      festId: e.target.value as "vectors" | "kurukshetra" | "rhythms",
                    })
                  }
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                >
                  <option value="vectors">vectors (Technical)</option>
                  <option value="kurukshetra">kurukshetra (Sports)</option>
                  <option value="rhythms">rhythms (Cultural)</option>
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

            <CropImageField
              label="BANNER IMAGE (16:9)"
              value={modal.image || ""}
              onChange={(url) => setModal({ ...modal, image: url })}
              aspectRatio={16 / 9}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[#a3a3a3] mb-1">WINNER</label>
                <input
                  type="text"
                  value={modal.winner || ""}
                  onChange={(e) => setModal({ ...modal, winner: e.target.value })}
                  placeholder="TBD"
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-[#a3a3a3] mb-1">RUNNER-UP</label>
                <input
                  type="text"
                  value={modal.runnerUp || ""}
                  onChange={(e) => setModal({ ...modal, runnerUp: e.target.value })}
                  placeholder="TBD"
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-[#a3a3a3] mb-1">ORGANIZER</label>
                <input
                  type="text"
                  value={modal.organizer || ""}
                  onChange={(e) => setModal({ ...modal, organizer: e.target.value })}
                  placeholder="SHAIDS Committee"
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#a3a3a3] mb-1">SHORT SUMMARY</label>
              <textarea
                value={modal.desc || ""}
                onChange={(e) => setModal({ ...modal, desc: e.target.value })}
                className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2 h-20"
              />
            </div>

            <div>
              <label className="block text-[#a3a3a3] mb-1">DETAILED INFO</label>
              <textarea
                value={modal.detailedInfo || ""}
                onChange={(e) => setModal({ ...modal, detailedInfo: e.target.value })}
                className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2 h-24"
              />
            </div>

            <GalleryBatchField
              label="SUB-EVENT SNAPSHOTS"
              images={modal.eventGallery || []}
              onChange={(imgs) => setModal({ ...modal, eventGallery: imgs })}
            />
          </>
        )}
      </AdminModalShell>

      <ConfirmDeleteDialog
        targetLabel={deleteTarget?.title || null}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (deleteTarget) await deleteFestSubEvent(deleteTarget.id);
        }}
      />
    </div>
  );
}
