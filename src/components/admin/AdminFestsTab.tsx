"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowRight, ChevronLeft, ChevronRight, Edit3, Music, Plus, Sparkles, Trash2, Trophy, Upload } from "lucide-react";
import { toast } from "sonner";
import {
  useContent,
  type AcademicYear,
  type FestSubEvent,
} from "@/context/content-context";
import { generateUUID, uploadMediaFile } from "@/lib/supabase";
import { useCurrentAcademicYear } from "@/lib/use-academic-year";
import { useQueryParam } from "@/lib/use-query-param";
import { buildCommitteeYears, validateOptionalUrl } from "@/lib/utils";
import {
  AdminModalShell,
  ConfirmDeleteDialog,
  CropImageField,
  GalleryBatchField,
} from "./AdminMediaFields";
import AdminPreviewFrame from "./AdminPreviewFrame";
import { AdminActionButton, AdminSectionHeader } from "./AdminUi";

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
  const [rawFest, setRawFest] = useQueryParam("fest");
  const selectedFest: "vectors" | "kurukshetra" | "rhythms" =
    rawFest === "kurukshetra" || rawFest === "rhythms" || rawFest === "vectors"
      ? rawFest
      : "vectors";
  const setSelectedFest = (fest: "vectors" | "kurukshetra" | "rhythms") => {
    setRawFest(fest === "vectors" ? null : fest);
  };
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

  const FEST_META = {
    vectors: {
      index: "01",
      title: "VECTORS 2026",
      subtitle: "TECHNICAL FEST",
      desc: "AI Hackathons, CodeSprint, Project Expo & Tech Papers.",
      gradient: "linear-gradient(180deg, #d1fae5 0%, #34d399 46%, #065f46 100%)",
      pin: "#10b981",
      meta: "text-[#022c22]/85",
      icon: Sparkles,
      href: "/events/fests/vectors",
    },
    kurukshetra: {
      index: "02",
      title: "KURUKSHETRA 2026",
      subtitle: "SPORTS FEST",
      desc: "Cricket, Football, Turf Leagues & Track Events.",
      gradient: "linear-gradient(180deg, #fef3c7 0%, #f5b942 46%, #92400e 100%)",
      pin: "#f59e0b",
      meta: "text-[#451a03]/85",
      icon: Trophy,
      href: "/events/fests/kurukshetra",
    },
    rhythms: {
      index: "03",
      title: "RHYTHMS 2026",
      subtitle: "CULTURAL FEST",
      desc: "Dance, Battle of Bands, Fashion Parade & Nukkad Natak.",
      gradient: "linear-gradient(180deg, #ffe4e6 0%, #fb7185 46%, #881337 100%)",
      pin: "#e11d48",
      meta: "text-[#4c0519]/85",
      icon: Music,
      href: "/events/fests/rhythms",
    },
  } as const;

  const activeFestMeta = FEST_META[selectedFest];
  const FestPreviewIcon = activeFestMeta.icon;
  const activeFestSubEvents = festSubEvents.filter((s) => s.festId === selectedFest);
  const previewSubEvent = activeFestSubEvents[0] ?? null;

  return (
    <div className="space-y-14">
      <AdminPreviewFrame
        label={`LIVE /EVENTS SIDEBAR & ${selectedFest.toUpperCase()} FEST PREVIEW`}
        href={activeFestMeta.href}
        hrefLabel={`VIEW ${selectedFest.toUpperCase()}`}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
          <div
            className="relative min-h-[156px] p-5 overflow-hidden flex flex-col justify-between gap-4"
            style={{ background: activeFestMeta.gradient }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0"
              style={{
                backgroundImage: [
                  "linear-gradient(180deg, rgba(0,0,0,0) 32%, rgba(0,0,0,0.34) 100%)",
                  "linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px)",
                  "linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)",
                ].join(", "),
                backgroundSize: "100% 100%, 16% 24%, 16% 24%",
              }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px]"
              style={{ backgroundColor: activeFestMeta.pin }}
            />
            <div className="relative z-10 flex items-center justify-between">
              <span
                className={`font-mono text-[10.5px] font-semibold uppercase tracking-[1.2px] ${activeFestMeta.meta}`}
              >
                {activeFestMeta.index} · {activeFestMeta.subtitle}
              </span>
              <FestPreviewIcon className={`w-4 h-4 ${activeFestMeta.meta}`} aria-hidden="true" />
            </div>
            <div className="relative z-10 flex items-end justify-between gap-4">
              <div>
                <h3 className="font-sans text-[22px] font-medium tracking-[-0.03em] leading-none text-white">
                  {activeFestMeta.title}
                </h3>
                <p className="mt-1.5 text-[12.5px] text-white/92 leading-snug">
                  {activeFestMeta.desc}
                </p>
              </div>
              <span className="w-[34px] h-[34px] bg-white text-[#0a1426] flex items-center justify-center shrink-0">
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </div>
          </div>

          <div className="p-4 bg-white/[0.08] border-t border-dotted border-white/25 flex flex-col justify-between gap-3">
            <div className="font-mono text-[10px] uppercase tracking-[1.2px] text-[#eaf0f6]/80 flex items-center justify-between gap-2">
              <span>{activeFestSubEvents.length} SUB-EVENT(S)</span>
              <span>{activeCarousel.length} GALLERY PHOTO(S)</span>
            </div>
            {previewSubEvent ? (
              <div>
                <h4 className="font-sans text-[17px] font-medium text-white leading-snug">
                  {previewSubEvent.title}
                </h4>
                <p className="mt-1 text-[13px] text-[#eaf0f6]/85 line-clamp-2">
                  {previewSubEvent.desc}
                </p>
                <p className="mt-2 font-mono text-[10px] uppercase tracking-[1.1px] text-[#93c5fd]">
                  WINNER: {previewSubEvent.winner || "TBD"}
                </p>
              </div>
            ) : (
              <p className="text-[13px] text-[#eaf0f6]/75">
                No sub-events added for {selectedFest.toUpperCase()} yet.
              </p>
            )}
          </div>
        </div>
      </AdminPreviewFrame>

      {/* Section A: Fest Sub-Events */}
      <section className="space-y-6">
        <AdminSectionHeader
          title="Fest Sub-Events"
          count={festSubEvents.length}
          description="Manage competitions, winners, and banners across VECTORS, KURUKSHETRA, and RHYTHMS."
          actions={
            <AdminActionButton
              label="ADD FEST SUB-EVENT"
              icon={<Plus className="w-3.5 h-3.5" aria-hidden="true" />}
              onClick={() =>
                setModal({
                  festId: selectedFest,
                  eventGallery: [],
                  academicYear: currentYear,
                })
              }
            />
          }
        />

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
                <p className="text-[13px] text-[#dce8f8]/78 leading-relaxed line-clamp-2">{sub.desc}</p>
                <div className="text-[12px] font-sans text-[#b9cde6]/82 pt-1">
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
      <section className="admin-panel p-6 md:p-8 space-y-6">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] bg-[#0e76ff]"
        />
        <AdminSectionHeader
          title="Fest Gallery Carousel Manager"
          count={activeCarousel.length}
          description="Manage photos displayed in each flagship fest's public gallery."
          actions={
            <div className="flex flex-wrap items-center gap-[2px] font-mono text-xs">
              {(["vectors", "kurukshetra", "rhythms"] as const).map((festKey) => {
                const active = selectedFest === festKey;
                return (
                  <button
                    key={festKey}
                    type="button"
                    onClick={() => setSelectedFest(festKey)}
                    className="ui-button secondary allow-parent-hover shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                  >
                    <span
                      className={`content btn-secondary theme-dark !backdrop-blur-none ${
                        active ? "!text-white !bg-[rgba(238,238,240,0.18)]" : "!text-white/75"
                      }`}
                    >
                      <span className="btn-content">
                        <span className="flex items-center gap-1.5">
                          {active && <span className="w-1.5 h-1.5 bg-[#0e76ff] inline-block" />}
                          <span>
                            {festKey} ({(festGalleries[festKey] || []).length})
                          </span>
                        </span>
                        <span className="flex items-center gap-1.5">
                          {active && <span className="w-1.5 h-1.5 bg-[#0e76ff] inline-block" />}
                          <span>
                            {festKey} ({(festGalleries[festKey] || []).length})
                          </span>
                        </span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          }
        />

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
          <div className="p-8 border border-dashed border-white/[0.16] text-center font-sans text-[14px] text-[#dce8f8]/78">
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
