"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { RotateCw, Sparkles, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { BLUE_GRID_GRADIENT, PortraitBackdrop } from "@/components/PortraitBackdrop";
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
  const [removeBg, setRemoveBg] = useState(false);
  const [bgTolerance, setBgTolerance] = useState(32);
  const [processedPreviewUrl, setProcessedPreviewUrl] = useState<string>("");

  const dragStartRef = useRef<{ x: number; y: number; startX: number; startY: number }>({
    x: 0,
    y: 0,
    startX: 0,
    startY: 0,
  });
  const frameRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  useDialogBehavior(true, onClose, modalRef);

  const isPortrait = aspectRatio < 1.0;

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

  // Auto-detect opaque portraits with a uniform studio backdrop (e.g. solid black/white)
  useEffect(() => {
    if (!previewUrl || !isPortrait) return;
    let active = true;
    const img = new window.Image();
    img.onload = () => {
      if (!active) return;
      const sampleW = Math.min(120, img.naturalWidth || 120);
      const sampleH = Math.min(120, img.naturalHeight || 120);
      const c = document.createElement("canvas");
      c.width = sampleW;
      c.height = sampleH;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, sampleW, sampleH);
      const { data } = ctx.getImageData(0, 0, sampleW, sampleH);

      const tl = 0;
      const tr = (sampleW - 1) * 4;
      const hasAlpha = data[tl + 3] < 245 || data[tr + 3] < 245;
      if (hasAlpha) {
        setRemoveBg(false);
        return;
      }
      const dist = Math.hypot(
        data[tl] - data[tr],
        data[tl + 1] - data[tr + 1],
        data[tl + 2] - data[tr + 2]
      );
      setRemoveBg(dist < 22);
    };
    img.src = previewUrl;
    return () => {
      active = false;
    };
  }, [previewUrl, isPortrait]);

  // Generate transparent cutout preview when removeBg is enabled
  useEffect(() => {
    if (!previewUrl || !isPortrait || !removeBg) {
      return;
    }
    let active = true;
    const img = new window.Image();
    img.onload = () => {
      if (!active) return;
      const maxSide = 1200;
      const scale = Math.min(1, maxSide / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
      const w = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
      const h = Math.max(1, Math.round((img.naturalHeight || 1) * scale));
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, w, h);
      removeUniformEdgeBackground(ctx, w, h, bgTolerance);
      if (active) {
        setProcessedPreviewUrl(c.toDataURL("image/png"));
      }
    };
    img.src = previewUrl;
    return () => {
      active = false;
    };
  }, [previewUrl, isPortrait, removeBg, bgTolerance]);

  const activeImageUrl = useMemo(
    () => (isPortrait && removeBg && processedPreviewUrl ? processedPreviewUrl : previewUrl),
    [isPortrait, removeBg, processedPreviewUrl, previewUrl]
  );

  const MAX_OUTPUT_DIMENSION = isPortrait ? 1200 : 1280;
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
    if (!activeImageUrl) return;
    setUploading(true);

    try {
      const img = new window.Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Failed to load image for cropping."));
        img.src = activeImageUrl;
      });

      const canvas = document.createElement("canvas");
      canvas.width = outputWidth;
      canvas.height = outputHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context unavailable.");

      if (isPortrait) {
        ctx.clearRect(0, 0, outputWidth, outputHeight);
      } else {
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, outputWidth, outputHeight);
      }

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

      const exportBlob = (mime: string, quality?: number) =>
        new Promise<Blob | null>((resolve) => {
          canvas.toBlob((result) => resolve(result), mime, quality);
        });

      let blob = await exportBlob("image/webp", isPortrait ? 0.8 : 0.78);
      let outMime = "image/webp";
      if (!blob || blob.type !== "image/webp") {
        if (isPortrait) {
          blob = await exportBlob("image/png");
          outMime = "image/png";
        } else {
          blob = await exportBlob("image/jpeg", 0.8);
          outMime = "image/jpeg";
        }
      }
      if (!blob) throw new Error("Could not export cropped image.");

      const ext = outMime === "image/webp" ? "webp" : outMime === "image/png" ? "png" : "jpg";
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

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Crop and upload image"
      data-lenis-prevent
      onClick={(e) => {
        if (e.target === e.currentTarget && !uploading) onClose();
      }}
      className="fixed inset-0 z-[2200] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        data-lenis-prevent
        className="admin-dialog max-w-xl w-full max-h-[88dvh] flex flex-col overflow-hidden focus:outline-none"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] bg-[#0e76ff] z-20"
        />
        <div className="shrink-0 flex items-center justify-between border-b border-dotted border-white/[0.16] px-6 py-4 bg-[#040a18]">
          <div>
            <div className="font-mono text-[10.5px] font-semibold uppercase tracking-[1.2px] text-[#60a5fa]">
              CROP IMAGE (
              {isPortrait
                ? "3:4 PORTRAIT"
                : Math.abs(aspectRatio - 4 / 3) < 0.05
                  ? "4:3 SLIDE"
                  : "16:9 BANNER"}
              )
            </div>
            <p className="font-sans text-[13px] text-[#dce8f8]/80 mt-0.5">
              Drag to position, zoom, or rotate 90&deg;. Exports {outputWidth}&times;{outputHeight}px
              WebP.
            </p>
          </div>
          <button
            type="button"
            disabled={uploading}
            onClick={onClose}
            className="p-2 border border-white/[0.14] text-[#9aa9bc] hover:text-white hover:border-[#0e76ff] cursor-pointer transition-colors"
            aria-label="Cancel crop"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div
          data-lenis-prevent
          className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain modal-scroll px-6 py-5 space-y-5"
        >
        <div className="flex justify-center">
          <div
            ref={frameRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{
              aspectRatio: String(aspectRatio),
              ...(isPortrait ? { background: BLUE_GRID_GRADIENT } : {}),
            }}
            className="relative w-full max-w-[440px] bg-black border border-[#0e76ff]/50 overflow-hidden cursor-grab active:cursor-grabbing select-none touch-none"
          >
            {activeImageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={activeImageUrl}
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
                className={`relative z-10 absolute left-1/2 top-1/2 max-w-none max-h-none min-w-full min-h-full object-cover pointer-events-none ${
                  isPortrait ? "grayscale contrast-105 brightness-105" : ""
                }`}
              />
            )}
            {isPortrait && <PortraitBackdrop tone="blue-grid" />}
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

        {isPortrait && (
          <div className="flex flex-wrap items-center justify-between gap-3 border border-[#262626] bg-[#080d1a]/80 px-3 py-2.5 font-mono text-xs">
            <label className="inline-flex items-center gap-2 text-white cursor-pointer select-none">
              <input
                type="checkbox"
                checked={removeBg}
                onChange={(e) => setRemoveBg(e.target.checked)}
                className="accent-[#0e76ff]"
              />
              <Sparkles className="w-3.5 h-3.5 text-[#0e76ff]" />
              <span>REMOVE SOLID BACKGROUND</span>
            </label>
            {removeBg && (
              <label className="flex items-center gap-2 text-[#a3a3a3] min-w-[180px]">
                <span>EDGE ({bgTolerance})</span>
                <input
                  type="range"
                  min={10}
                  max={80}
                  step={2}
                  value={bgTolerance}
                  onChange={(e) => setBgTolerance(Number(e.target.value))}
                  className="flex-1 accent-[#0e76ff]"
                />
              </label>
            )}
          </div>
        )}
        </div>

        <div className="shrink-0 flex justify-end gap-2 px-6 py-4 border-t border-dotted border-white/[0.16] bg-[#040a18] font-mono text-xs">
          <button
            type="button"
            disabled={uploading}
            onClick={onClose}
            className="ui-button secondary allow-parent-hover disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
          >
            <span className="content btn-secondary theme-dark !backdrop-blur-none">
              <span className="btn-content">
                <span>CANCEL</span>
                <span>CANCEL</span>
              </span>
            </span>
          </button>
          <button
            type="button"
            disabled={uploading}
            onClick={() => void handleCropAndUpload()}
            className="ui-button primary allow-parent-hover has-icon disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
          >
            <span className="content btn-primary theme-dark">
              <span className="btn-content">
                <span>{uploading ? "UPLOADING..." : "CROP & UPLOAD"}</span>
                <span>{uploading ? "UPLOADING..." : "CROP & UPLOAD"}</span>
              </span>
            </span>
            <span className="icon btn-accent shrink-0">
              <span className="btn-icon-roll">
                <span>
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <span>
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </span>
            </span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

/**
 * Flood-fills from the outer edges of a portrait canvas to remove a uniform
 * solid background (e.g. studio black or white) while preserving the subject.
 */
function removeUniformEdgeBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  tolerance: number
) {
  const imgData = ctx.getImageData(0, 0, width, height);
  const { data } = imgData;
  const total = width * height;
  const visited = new Uint8Array(total);

  // Reference color from top-left and top-right corners averaged
  const trIdx = (width - 1) * 4;
  const refR = Math.round((data[0] + data[trIdx]) / 2);
  const refG = Math.round((data[1] + data[trIdx + 1]) / 2);
  const refB = Math.round((data[2] + data[trIdx + 2]) / 2);

  const softLow = tolerance * 0.65;
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const enqueue = (idx: number) => {
    if (visited[idx]) return;
    visited[idx] = 1;
    queue[tail++] = idx;
  };

  for (let x = 0; x < width; x++) {
    enqueue(x);
    enqueue((height - 1) * width + x);
  }
  for (let y = 1; y < height - 1; y++) {
    enqueue(y * width);
    enqueue(y * width + (width - 1));
  }

  while (head < tail) {
    const idx = queue[head++];
    const p = idx * 4;
    const dr = data[p] - refR;
    const dg = data[p + 1] - refG;
    const db = data[p + 2] - refB;
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);

    if (dist > tolerance) continue;

    if (dist <= softLow) {
      data[p + 3] = 0;
    } else {
      const ratio = (dist - softLow) / Math.max(1, tolerance - softLow);
      data[p + 3] = Math.round(data[p + 3] * ratio);
    }

    const x = idx % width;
    const y = (idx - x) / width;
    if (x > 0) enqueue(idx - 1);
    if (x < width - 1) enqueue(idx + 1);
    if (y > 0) enqueue(idx - width);
    if (y < height - 1) enqueue(idx + width);
  }

  ctx.putImageData(imgData, 0, 0);
}
