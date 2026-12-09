"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCw, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { uploadMediaFile } from "@/lib/supabase";
import { useDialogBehavior } from "@/lib/use-dialog";

interface ImageCropperModalProps {
  file: File | null;
  aspectRatio: number;
  onClose: () => void;
  onUploaded: (url: string) => void;
}

export default function ImageCropperModal({
  file,
  aspectRatio,
  onClose,
  onUploaded,
}: ImageCropperModalProps) {
  if (!file) return null;
  const dialogKey = `${file.name}-${file.lastModified}-${file.size}-${aspectRatio}`;
  return (
    <ImageCropperDialog
      key={dialogKey}
      file={file}
      aspectRatio={aspectRatio}
      onClose={onClose}
      onUploaded={onUploaded}
    />
  );
}

function ImageCropperDialog({
  file,
  aspectRatio,
  onClose,
  onUploaded,
}: Omit<ImageCropperModalProps, "file"> & { file: File }) {
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number }>({ w: 1, h: 1 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);

  const dragStartRef = useRef<{ x: number; y: number; startX: number; startY: number }>({
    x: 0,
    y: 0,
    startX: 0,
    startY: 0,
  });
  const frameRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  useDialogBehavior(true, onClose, modalRef);

  useEffect(() => {
    let active = true;
    const reader = new FileReader();
    reader.onload = () => {
      if (active && typeof reader.result === "string") {
        setPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);

    return () => {
      active = false;
    };
  }, [file]);

  const MAX_OUTPUT_DIMENSION = 1600;
  const outputWidth =
    aspectRatio >= 1 ? MAX_OUTPUT_DIMENSION : Math.round(MAX_OUTPUT_DIMENSION * aspectRatio);
  const outputHeight =
    aspectRatio >= 1 ? Math.round(MAX_OUTPUT_DIMENSION / aspectRatio) : MAX_OUTPUT_DIMENSION;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      startX: offset.x,
      startY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setOffset({
      x: dragStartRef.current.startX + (e.clientX - dragStartRef.current.x),
      y: dragStartRef.current.startY + (e.clientY - dragStartRef.current.y),
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const handleCropAndUpload = async () => {
    if (!previewUrl) return;
    setUploading(true);

    try {
      const img = new window.Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Failed to load image for cropping."));
        img.src = previewUrl;
      });

      const canvas = document.createElement("canvas");
      canvas.width = outputWidth;
      canvas.height = outputHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context unavailable.");

      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, outputWidth, outputHeight);

      const frameWidth = frameRef.current?.clientWidth || outputWidth;
      const scaleToCanvas = outputWidth / frameWidth;

      const rad = (rotation * Math.PI) / 180;
      const isQuarterTurn = rotation % 180 !== 0;
      const rotatedW = isQuarterTurn ? naturalSize.h : naturalSize.w;
      const rotatedH = isQuarterTurn ? naturalSize.w : naturalSize.h;
      const baseScale = Math.max(outputWidth / rotatedW, outputHeight / rotatedH);
      const drawScale = baseScale * zoom;

      ctx.save();
      ctx.translate(
        outputWidth / 2 + offset.x * scaleToCanvas,
        outputHeight / 2 + offset.y * scaleToCanvas
      );
      ctx.rotate(rad);
      ctx.scale(drawScale, drawScale);
      ctx.drawImage(img, -naturalSize.w / 2, -naturalSize.h / 2, naturalSize.w, naturalSize.h);
      ctx.restore();

      const exportBlob = (mime: string, quality: number) =>
        new Promise<Blob | null>((resolve) => {
          canvas.toBlob((result) => resolve(result), mime, quality);
        });

      let blob = await exportBlob("image/webp", 0.88);
      let outMime = "image/webp";
      if (!blob || blob.type !== "image/webp") {
        blob = await exportBlob("image/jpeg", 0.9);
        outMime = "image/jpeg";
      }
      if (!blob) throw new Error("Could not export cropped image.");

      const ext = outMime === "image/webp" ? "webp" : "jpg";
      const baseName = file.name.replace(/\.[^/.]+$/, "") || "image";
      const croppedFile = new File([blob], `${baseName}_cropped.${ext}`, { type: outMime });
      const uploadedUrl = await uploadMediaFile(croppedFile);
      onUploaded(uploadedUrl);
      toast.success("Cropped image uploaded!");
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Crop upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Crop and upload image"
      onClick={(e) => {
        if (e.target === e.currentTarget && !uploading) onClose();
      }}
      className="fixed inset-0 z-[1100] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        className="card-frosted bg-[#060b16] border border-[#0e76ff]/40 max-w-xl w-full p-6 space-y-5"
      >
        <div className="flex items-center justify-between border-b border-[#262626] pb-3">
          <div>
            <div className="mono-small text-[#0e76ff] font-bold">
              CROP IMAGE ({aspectRatio === 1 ? "1:1 PORTRAIT" : "16:9 BANNER"})
            </div>
            <p className="text-[11px] font-mono text-[#a3a3a3]">
              Drag to position, zoom, or rotate 90&deg;. Exports {outputWidth}&times;{outputHeight}px
              WebP.
            </p>
          </div>
          <button
            type="button"
            disabled={uploading}
            onClick={onClose}
            className="p-2 border border-[#262626] text-[#a3a3a3] hover:text-white cursor-pointer"
            aria-label="Cancel crop"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex justify-center">
          <div
            ref={frameRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ aspectRatio: String(aspectRatio) }}
            className="relative w-full max-w-[440px] bg-black border border-[#0e76ff]/50 overflow-hidden cursor-grab active:cursor-grabbing select-none touch-none"
          >
            {previewUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt="Crop preview"
                draggable={false}
                onLoad={(e) =>
                  setNaturalSize({
                    w: e.currentTarget.naturalWidth || 1,
                    h: e.currentTarget.naturalHeight || 1,
                  })
                }
                style={{
                  transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) rotate(${rotation}deg) scale(${zoom})`,
                }}
                className="absolute left-1/2 top-1/2 max-w-none max-h-none min-w-full min-h-full object-cover pointer-events-none"
              />
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 font-mono text-xs">
          <label className="flex-1 flex items-center gap-3 text-[#a3a3a3]">
            <span>ZOOM ({Math.round(zoom * 100)}%)</span>
            <input
              type="range"
              min={0.5}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="flex-1 accent-[#0e76ff]"
            />
          </label>
          <button
            type="button"
            onClick={() => setRotation((r) => (r + 90) % 360)}
            className="px-3 py-2 border border-[#262626] bg-[#080d1a] text-white hover:border-[#0e76ff] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" /> ROTATE 90&deg;
          </button>
        </div>

        <div className="flex justify-end gap-3 pt-3 border-t border-[#262626] font-mono text-xs">
          <button
            type="button"
            disabled={uploading}
            onClick={onClose}
            className="px-4 py-2 border border-[#262626] text-[#a3a3a3] hover:text-white cursor-pointer"
          >
            CANCEL
          </button>
          <button
            type="button"
            disabled={uploading}
            onClick={() => void handleCropAndUpload()}
            className="px-5 py-2 bg-[#0e76ff] hover:bg-[#0062df] text-white font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Upload className="w-4 h-4" />
            {uploading ? "UPLOADING..." : "CROP & UPLOAD"}
          </button>
        </div>
      </div>
    </div>
  );
}
