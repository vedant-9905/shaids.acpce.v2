"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, Share2, X } from "lucide-react";
import { toast } from "sonner";
import { useDialogBehavior } from "@/lib/use-dialog";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  url: string;
}

const subscribeNoop = () => () => {};
const getClientNativeShare = () =>
  typeof navigator !== "undefined" && typeof navigator.share === "function";
const getServerNativeShare = () => false;

export default function ShareModal({
  isOpen,
  onClose,
  title,
  description,
  url,
}: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const supportsNativeShare = useSyncExternalStore(
    subscribeNoop,
    getClientNativeShare,
    getServerNativeShare
  );

  useDialogBehavior(isOpen, onClose, containerRef);

  if (!isOpen || typeof document === "undefined") return null;

  const shareText = description ? `${title} — ${description}` : title;
  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(shareText);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Event link copied to clipboard!");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy link to clipboard.");
    }
  };

  const handleInstagramShare = async () => {
    try {
      await navigator.clipboard.writeText(`${shareText}\n${url}`);
      toast.success("Caption & link copied for Instagram!");
    } catch {
      toast.error("Could not copy caption to clipboard.");
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator === "undefined" || typeof navigator.share !== "function") return;
    try {
      await navigator.share({ title, text: description, url });
    } catch {
      // User cancelled native share
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Share Event Details"
      data-lenis-prevent
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[2000] bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        ref={containerRef}
        tabIndex={-1}
        className="card-frosted max-w-md w-full p-5 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] border border-white/15 has-pin has-pin--light space-y-5 bg-[#060b16]"
      >
        <div className="flex items-center justify-between border-b border-[#262626] pb-3">
          <div className="mono-small text-[#0e76ff] font-bold flex items-center gap-2">
            <Share2 className="w-4 h-4" /> SHARE EVENT DETAILS
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 border border-[#262626] text-[#a3a3a3] hover:text-white cursor-pointer"
            aria-label="Close share dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-1">
          <h3 className="text-lg font-bold font-sans text-white line-clamp-2">{title}</h3>
          {description && <p className="text-xs text-[#a3a3a3] line-clamp-2">{description}</p>}
        </div>

        <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
          <a
            href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`${shareText} ${url}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 border border-[#262626] bg-[#080d1a] text-white hover:border-[#0e76ff] text-center"
          >
            WHATSAPP
          </a>
          <a
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 border border-[#262626] bg-[#080d1a] text-white hover:border-[#0e76ff] text-center"
          >
            LINKEDIN
          </a>
          <a
            href={`https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 border border-[#262626] bg-[#080d1a] text-white hover:border-[#0e76ff] text-center"
          >
            X / TWITTER
          </a>
          <button
            type="button"
            onClick={handleInstagramShare}
            className="px-4 py-2.5 border border-[#262626] bg-[#080d1a] text-white hover:border-[#0e76ff] cursor-pointer"
          >
            INSTAGRAM COPY
          </button>
        </div>

        <div className="flex items-center gap-2 pt-2 border-t border-[#262626]">
          <input
            type="text"
            readOnly
            value={url}
            aria-label="Event share link"
            className="flex-1 bg-[#080d1a] border border-[#262626] text-xs font-mono text-[#a3a3a3] px-3 py-2 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleCopyUrl}
            className="px-4 py-2 bg-[#0e76ff] text-white font-mono text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#0062df] cursor-pointer shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "COPIED" : "COPY"}
          </button>
        </div>

        {supportsNativeShare && (
          <button
            type="button"
            onClick={handleNativeShare}
            className="w-full py-2.5 border border-[#0e76ff]/40 text-[#0e76ff] hover:bg-[#0e76ff] hover:text-white font-mono text-xs font-bold transition-colors cursor-pointer"
          >
            SHARE VIA DEVICE SHEET
          </button>
        )}
      </div>
    </div>,
    document.body
  );
}
