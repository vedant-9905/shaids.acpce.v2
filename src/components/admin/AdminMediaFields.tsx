"use client";

import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Crop, FileText, FolderSync, Trash2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { BLUE_GRID_GRADIENT, PortraitBackdrop } from "@/components/PortraitBackdrop";
import { supabase, uploadBrochureFile, uploadMediaFile } from "@/lib/supabase";
import { useDialogBehavior } from "@/lib/use-dialog";

const ImageCropperModal = dynamic(() => import("./ImageCropperModal"), { ssr: false });

export function CropImageField({
  label,
  value,
  onChange,
  aspectRatio,
  placeholder = "https://...",
}: {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  aspectRatio: number;
  placeholder?: string;
}) {
  const [cropFile, setCropFile] = useState<File | null>(null);

  return (
    <div className="space-y-2 min-w-0">
      <label>{label}</label>
      <div className="flex flex-col sm:flex-row gap-2 min-w-0">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 min-w-0 bg-[#020612]/90 border border-white/[0.14] text-white px-3.5 py-2.5 focus:outline-none focus:border-[#0e76ff]"
        />
        <label className="px-3.5 py-2.5 bg-[#0e76ff]/20 border border-[#0e76ff]/45 hover:bg-[#0e76ff] text-white cursor-pointer font-mono text-[11px] uppercase tracking-[1.1px] inline-flex items-center justify-center gap-1.5 transition-colors shrink-0">
          <Crop className="w-3.5 h-3.5" /> CROP &amp; UPLOAD
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0] || null;
              e.target.value = "";
              if (file) setCropFile(file);
            }}
          />
        </label>
      </div>

      {value && (
        <div
          style={{
            aspectRatio: String(aspectRatio),
            ...(aspectRatio < 1.0 ? { background: BLUE_GRID_GRADIENT } : {}),
          }}
          className="relative w-40 border border-white/[0.14] bg-[#020612] overflow-hidden"
        >
          <Image
            src={value}
            alt={label}
            fill
            sizes="160px"
            className={`relative z-10 object-cover ${aspectRatio < 1.0 ? "grayscale contrast-105 brightness-105" : ""}`}
            unoptimized={value.startsWith("data:")}
          />
          {aspectRatio < 1.0 && <PortraitBackdrop tone="blue-grid" />}
        </div>
      )}

      {cropFile && (
        <ImageCropperModal
          file={cropFile}
          aspectRatio={aspectRatio}
          onClose={() => setCropFile(null)}
          onUploaded={onChange}
        />
      )}
    </div>
  );
}

export function GalleryBatchField({
  label,
  images,
  onChange,
  buttonLabel = "BATCH UPLOAD PHOTOS",
  folderPath = "04-events/uploads",
}: {
  label: string;
  images: string[];
  onChange: (nextImages: string[]) => void;
  buttonLabel?: string;
  folderPath?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [syncingDrive, setSyncingDrive] = useState(false);
  const [showDriveSync, setShowDriveSync] = useState(false);
  const [driveFolderInput, setDriveFolderInput] = useState("");
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const movePhoto = (from: number, to: number) => {
    if (from === to || to < 0 || to >= images.length) return;
    const copy = [...images];
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    onChange(copy);
  };

  const handleBatchUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    const uploaded: string[] = [];

    try {
      for (const file of Array.from(files)) {
        const url = await uploadMediaFile(file, "shaids-assets", folderPath);
        uploaded.push(url);
      }
      onChange([...images, ...uploaded]);
      toast.success(`Uploaded ${uploaded.length} photo(s)!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Batch upload failed.");
      if (uploaded.length > 0) {
        onChange([...images, ...uploaded]);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleDriveFolderSync = async () => {
    const trimmed = driveFolderInput.trim();
    if (!trimmed) {
      toast.error("Paste a Google Drive folder URL or ID first.");
      return;
    }
    setSyncingDrive(true);
    try {
      const session = supabase ? (await supabase.auth.getSession()).data.session : null;
      const token = session?.access_token;
      if (!token) throw new Error("Admin session expired. Please sign in again.");

      const res = await fetch("/api/admin/drive/sync", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ folderUrlOrId: trimmed }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        images?: string[];
        error?: string;
      };
      if (!res.ok || !Array.isArray(data.images)) {
        throw new Error(data.error || "Could not sync Drive folder.");
      }
      const existing = new Set(images);
      const added = data.images.filter((u) => !existing.has(u));
      if (added.length === 0) {
        toast.info(
          data.images.length === 0
            ? "No images found in that Drive folder."
            : "All images from that Drive folder are already added."
        );
      } else {
        onChange([...images, ...added]);
        toast.success(`Synced ${added.length} new photo(s) from Google Drive!`);
      }
      setDriveFolderInput("");
      setShowDriveSync(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Drive sync failed.");
    } finally {
      setSyncingDrive(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-[#a3a3a3]">{label}</label>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowDriveSync((v) => !v)}
            className="px-3 py-1.5 bg-white/[0.06] border border-white/[0.18] hover:border-[#0e76ff] text-white cursor-pointer font-mono text-[11px] inline-flex items-center gap-1.5 transition-colors"
          >
            <FolderSync className="w-3.5 h-3.5" />
            SYNC DRIVE FOLDER
          </button>
          <label className="px-3 py-1.5 bg-[#0e76ff]/20 border border-[#0e76ff]/40 hover:bg-[#0e76ff] text-white cursor-pointer font-mono text-[11px] inline-flex items-center gap-1.5 transition-colors">
            <Upload className="w-3.5 h-3.5" />
            {uploading ? "UPLOADING..." : buttonLabel}
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={uploading}
              className="hidden"
              onChange={(e) => {
                const selected = e.target.files;
                void handleBatchUpload(selected).finally(() => {
                  e.target.value = "";
                });
              }}
            />
          </label>
        </div>
      </div>

      {showDriveSync && (
        <div className="flex flex-col sm:flex-row gap-2 p-3 border border-white/[0.14] bg-[#020612]/90">
          <input
            type="text"
            value={driveFolderInput}
            onChange={(e) => setDriveFolderInput(e.target.value)}
            placeholder="Paste Google Drive folder URL or ID..."
            className="flex-1 min-w-0 bg-black/50 border border-white/[0.14] text-white px-3 py-2 text-xs font-mono focus:outline-none focus:border-[#0e76ff]"
          />
          <button
            type="button"
            disabled={syncingDrive}
            onClick={() => void handleDriveFolderSync()}
            className="px-3.5 py-2 bg-[#0e76ff] hover:bg-[#0062df] disabled:opacity-50 text-white font-mono text-[11px] uppercase tracking-[1.1px] cursor-pointer shrink-0"
          >
            {syncingDrive ? "SYNCING..." : "IMPORT PHOTOS"}
          </button>
        </div>
      )}

      {images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {images.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              draggable
              onDragStart={() => setDragIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIdx !== null && dragIdx !== idx) {
                  movePhoto(dragIdx, idx);
                }
                setDragIdx(null);
              }}
              className="relative aspect-video border border-[#262626] bg-[#02040a] overflow-hidden group cursor-grab active:cursor-grabbing"
            >
              <Image
                src={url}
                alt={`Gallery ${idx + 1}`}
                fill
                sizes="140px"
                className="object-cover"
                unoptimized={url.startsWith("data:")}
              />
              <div className="absolute bottom-1 left-1 flex items-center gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => movePhoto(idx, idx - 1)}
                  className="p-0.5 bg-black/80 text-white hover:bg-[#0e76ff] disabled:opacity-30 cursor-pointer"
                  aria-label={`Move photo ${idx + 1} left`}
                >
                  <ChevronLeft className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  disabled={idx === images.length - 1}
                  onClick={() => movePhoto(idx, idx + 1)}
                  className="p-0.5 bg-black/80 text-white hover:bg-[#0e76ff] disabled:opacity-30 cursor-pointer"
                  aria-label={`Move photo ${idx + 1} right`}
                >
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => onChange(images.filter((_, i) => i !== idx))}
                className="absolute top-1 right-1 p-1 bg-black/80 text-red-400 hover:bg-red-500 hover:text-white cursor-pointer"
                aria-label={`Remove photo ${idx + 1}`}
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function PdfBrochureField({
  label = "BROCHURE PDF / URL",
  value,
  onChange,
  placeholder = "https://... or upload PDF",
}: {
  label?: string;
  value: string;
  onChange: (nextUrl: string) => void;
  placeholder?: string;
}) {
  const [uploading, setUploading] = useState(false);

  const handlePdfUpload = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadBrochureFile(file);
      onChange(url);
      toast.success("PDF brochure uploaded!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "PDF upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-1 min-w-0">
      <label>{label}</label>
      <div className="flex flex-col sm:flex-row gap-2 min-w-0">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 min-w-0 bg-[#020612]/90 border border-white/[0.14] text-white px-3.5 py-2.5 focus:outline-none focus:border-[#0e76ff]"
        />
        <label className="px-3.5 py-2.5 bg-[#0e76ff]/20 border border-[#0e76ff]/45 hover:bg-[#0e76ff] text-white cursor-pointer font-mono text-[11px] uppercase tracking-[1.1px] inline-flex items-center justify-center gap-1.5 transition-colors shrink-0">
          <FileText className="w-3.5 h-3.5" />
          {uploading ? "UPLOADING..." : "UPLOAD PDF"}
          <input
            type="file"
            accept="application/pdf,.pdf"
            disabled={uploading}
            className="hidden"
            onChange={(e) => {
              const selected = e.target.files?.[0] || null;
              e.target.value = "";
              void handlePdfUpload(selected);
            }}
          />
        </label>
      </div>
    </div>
  );
}

export function AdminModalShell({
  isOpen,
  title,
  onClose,
  onSubmit,
  submitLabel,
  children,
}: {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  submitLabel: string;
  children: React.ReactNode;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  useDialogBehavior(isOpen, onClose, formRef);

  if (!isOpen || typeof document === "undefined") return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      data-lenis-prevent
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 bg-black/82 backdrop-blur-md z-[2000] flex items-center justify-center p-4 sm:p-6 overflow-hidden"
    >
      <form
        ref={formRef}
        tabIndex={-1}
        onSubmit={onSubmit}
        className="admin-dialog max-w-2xl w-full max-h-[88dvh] flex flex-col overflow-hidden focus:outline-none"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] bg-[#0e76ff] z-20"
        />
        <div className="shrink-0 flex justify-between items-center border-b border-dotted border-white/[0.16] px-6 md:px-8 py-5 bg-[#040a18]">
          <h3 className="text-[22px] font-normal tracking-[-0.025em] font-sans text-white">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 border border-white/[0.14] text-[#9aa9bc] hover:text-white hover:border-[#0e76ff] cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div
          data-lenis-prevent
          className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain modal-scroll px-6 md:px-8 py-5 space-y-4 font-mono text-xs"
        >
          {children}
        </div>

        <div className="shrink-0 flex justify-end gap-2 px-6 md:px-8 py-4 border-t border-dotted border-white/[0.16] bg-[#040a18] font-mono text-xs">
          <button
            type="button"
            onClick={onClose}
            className="ui-button secondary allow-parent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
          >
            <span className="content btn-secondary theme-dark !backdrop-blur-none">
              <span className="btn-content">
                <span>CANCEL</span>
                <span>CANCEL</span>
              </span>
            </span>
          </button>
          <button
            type="submit"
            className="ui-button primary allow-parent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
          >
            <span className="content btn-primary theme-dark">
              <span className="btn-content">
                <span>{submitLabel}</span>
                <span>{submitLabel}</span>
              </span>
            </span>
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}

export function ConfirmDeleteDialog({
  targetLabel,
  onCancel,
  onConfirm,
}: {
  targetLabel: string | null;
  onCancel: () => void;
  onConfirm: () => Promise<void> | void;
}) {
  const [deleting, setDeleting] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogBehavior(Boolean(targetLabel), onCancel, dialogRef);

  if (!targetLabel || typeof document === "undefined") return null;

  const handleConfirm = async () => {
    setDeleting(true);
    try {
      await onConfirm();
      onCancel();
    } finally {
      setDeleting(false);
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Confirm deletion"
      data-lenis-prevent
      onClick={(e) => {
        if (e.target === e.currentTarget && !deleting) onCancel();
      }}
      className="fixed inset-0 bg-black/82 backdrop-blur-sm z-[2100] flex items-center justify-center p-4"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="admin-dialog !border-red-500/45 max-w-md w-full p-6 space-y-5 font-mono text-xs focus:outline-none"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] bg-red-500"
        />
        <div className="text-red-400 font-bold uppercase tracking-[1.2px]">
          Confirm Permanent Delete
        </div>
        <p className="text-sm font-sans text-[#b9cde6]/88 leading-relaxed">
          Are you sure you want to delete <strong className="text-white">{targetLabel}</strong>?
          Associated uploaded media will also be cleaned from storage.
        </p>
        <div className="flex justify-end gap-2 pt-4 border-t border-dotted border-white/[0.16]">
          <button
            type="button"
            disabled={deleting}
            onClick={onCancel}
            className="px-4 py-2 border border-white/[0.14] text-[#b9cde6] hover:text-white hover:border-white/30 cursor-pointer disabled:opacity-50 transition-colors"
          >
            CANCEL
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={() => void handleConfirm()}
            className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white font-bold cursor-pointer disabled:opacity-60 transition-colors"
          >
            {deleting ? "DELETING..." : "DELETE"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
