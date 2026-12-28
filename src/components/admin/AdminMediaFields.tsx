"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Crop, FileText, Trash2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { BLUE_GRID_GRADIENT, PortraitBackdrop } from "@/components/PortraitBackdrop";
import { uploadBrochureFile, uploadMediaFile } from "@/lib/supabase";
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
    <div className="space-y-2">
      <label className="block text-[#a3a3a3]">{label}</label>
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 bg-[#02040a] border border-[#262626] text-white px-3 py-2 focus:outline-none focus:border-[#0e76ff]"
        />
        <label className="px-3 py-2 bg-[#0e76ff]/20 border border-[#0e76ff]/40 hover:bg-[#0e76ff] text-white cursor-pointer font-mono text-xs inline-flex items-center gap-1.5 transition-colors shrink-0">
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
            ...(aspectRatio < 1.5 ? { background: BLUE_GRID_GRADIENT } : {}),
          }}
          className="relative w-40 border border-[#262626] bg-[#02040a] overflow-hidden"
        >
          <Image
            src={value}
            alt={label}
            fill
            sizes="160px"
            className={`relative z-10 object-cover ${aspectRatio < 1.5 ? "grayscale contrast-105 brightness-105" : ""}`}
            unoptimized={value.startsWith("data:")}
          />
          {aspectRatio < 1.5 && <PortraitBackdrop tone="blue-grid" />}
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
}: {
  label: string;
  images: string[];
  onChange: (nextImages: string[]) => void;
  buttonLabel?: string;
}) {
  const [uploading, setUploading] = useState(false);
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
        const url = await uploadMediaFile(file);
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

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-[#a3a3a3]">{label}</label>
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
    <div className="space-y-1">
      <label className="block text-[#a3a3a3] mb-1">{label}</label>
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 bg-[#02040a] border border-[#262626] text-white px-3 py-2 focus:outline-none focus:border-[#0e76ff]"
        />
        <label className="px-3 py-2 bg-[#0e76ff]/20 border border-[#0e76ff]/40 hover:bg-[#0e76ff] text-white cursor-pointer font-mono text-[11px] inline-flex items-center gap-1.5 transition-colors shrink-0">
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

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 bg-black/80 backdrop-blur-md z-[1050] flex items-center justify-center p-4"
    >
      <form
        ref={formRef}
        tabIndex={-1}
        onSubmit={onSubmit}
        className="bg-[#080d1a] border border-[#0e76ff]/40 p-6 md:p-8 max-w-2xl w-full space-y-5 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex justify-between items-center border-b border-[#262626] pb-4">
          <h3 className="text-xl font-bold font-sans text-white">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 border border-[#262626] text-[#a3a3a3] hover:text-white cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 font-mono text-xs">{children}</div>

        <div className="flex justify-end gap-3 pt-4 border-t border-[#262626] font-mono text-xs">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-[#262626] text-[#a3a3a3] hover:text-white cursor-pointer"
          >
            CANCEL
          </button>
          <button
            type="submit"
            className="px-5 py-2 bg-[#0e76ff] hover:bg-[#0062df] text-white font-bold cursor-pointer"
          >
            {submitLabel}
          </button>
        </div>
      </form>
    </div>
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

  if (!targetLabel) return null;

  const handleConfirm = async () => {
    setDeleting(true);
    try {
      await onConfirm();
      onCancel();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Confirm deletion"
      onClick={(e) => {
        if (e.target === e.currentTarget && !deleting) onCancel();
      }}
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[1150] flex items-center justify-center p-4"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="bg-[#080d1a] border border-red-500/40 max-w-md w-full p-6 space-y-5 font-mono text-xs"
      >
        <div className="text-red-400 font-bold uppercase tracking-wider">Confirm Permanent Delete</div>
        <p className="text-sm font-sans text-[#a3a3a3]">
          Are you sure you want to delete <strong className="text-white">{targetLabel}</strong>?
          Associated uploaded media will also be cleaned from storage.
        </p>
        <div className="flex justify-end gap-3 pt-2 border-t border-[#262626]">
          <button
            type="button"
            disabled={deleting}
            onClick={onCancel}
            className="px-4 py-2 border border-[#262626] text-[#a3a3a3] hover:text-white cursor-pointer"
          >
            CANCEL
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={() => void handleConfirm()}
            className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold cursor-pointer disabled:opacity-60"
          >
            {deleting ? "DELETING..." : "DELETE"}
          </button>
        </div>
      </div>
    </div>
  );
}
