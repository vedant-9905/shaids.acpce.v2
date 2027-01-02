"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useContent } from "@/context/content-context";
import {
  DEFAULT_HERO_CAROUSEL,
  parseHeroCarousel,
  serializeHeroCarousel,
  type HeroCarouselSlide,
} from "@/lib/content-types";
import { sanitizeSafeUrl, validateOptionalUrl } from "@/lib/utils";
import { CropImageField } from "./AdminMediaFields";

const ACCENT_PRESETS = [
  { label: "Cobalt", color: "#0e76ff", gradient: "from-[#051c3d] via-[#09356d] to-[#0b4b9b]" },
  { label: "Cyan", color: "#00f0ff", gradient: "from-[#082247] via-[#0c4080] to-[#125ebf]" },
  { label: "Emerald", color: "#10b981", gradient: "from-[#052e23] via-[#065f46] to-[#047857]" },
  { label: "Amber", color: "#f59e0b", gradient: "from-[#2f1a06] via-[#78350f] to-[#b45309]" },
  { label: "Rose", color: "#fb7185", gradient: "from-[#320b18] via-[#881337] to-[#be123c]" },
];

function createSlideId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `hero-slide-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function AdminHeroCarouselManager() {
  const { homeConfig, updateHomeConfig } = useContent();
  const savedItems = useMemo(
    () => parseHeroCarousel(homeConfig.about_text),
    [homeConfig.about_text]
  );

  const [draftItems, setDraftItems] = useState<HeroCarouselSlide[] | null>(null);
  const [saving, setSaving] = useState(false);

  const items = draftItems ?? savedItems;
  const hasChanges = draftItems !== null;
  const activeItems = items.filter((item) => item.active !== false);
  const previewSlide = activeItems[0] ?? null;
  const previewImageUrl = sanitizeSafeUrl(previewSlide?.image_url);

  const updateItem = (id: string, patch: Partial<HeroCarouselSlide>) => {
    setDraftItems((prev) =>
      (prev ?? savedItems).map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const addItem = () => {
    const nextNum = (draftItems ?? savedItems).length + 1;
    const preset = ACCENT_PRESETS[(nextNum - 1) % ACCENT_PRESETS.length];
    const newSlide: HeroCarouselSlide = {
      id: createSlideId(),
      tag: `${String(nextNum).padStart(2, "0")} // CAMPUS MOMENT`,
      title: "",
      subtitle: "",
      image_url: "",
      gradient: preset.gradient,
      accentColor: preset.color,
      active: true,
    };
    setDraftItems((prev) => [...(prev ?? savedItems), newSlide]);
  };

  const removeItem = (id: string) => {
    const current = draftItems ?? savedItems;
    if (current.length <= 4) {
      toast.info("Keep at least 4 hero carousel slides.");
      return;
    }
    setDraftItems(current.filter((item) => item.id !== id));
  };

  const toggleItemActive = (id: string, currentlyHidden: boolean) => {
    if (!currentlyHidden && activeItems.length <= 4) {
      toast.info("Keep at least 4 live slides visible on the hero carousel.");
      return;
    }
    updateItem(id, { active: currentlyHidden });
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    setDraftItems((prev) => {
      const list = [...(prev ?? savedItems)];
      const target = index + direction;
      if (target < 0 || target >= list.length) return list;
      const [moved] = list.splice(index, 1);
      list.splice(target, 0, moved);
      return list;
    });
  };

  const handleSave = async () => {
    const cleaned = items.map((item, idx) => {
      const fallback = DEFAULT_HERO_CAROUSEL[idx % DEFAULT_HERO_CAROUSEL.length];
      return {
        ...item,
        tag: item.tag.trim() || `${String(idx + 1).padStart(2, "0")} // SHAIDS`,
        title: item.title.trim(),
        subtitle: item.subtitle.trim(),
        image_url: item.image_url?.trim() || undefined,
        gradient: item.gradient || fallback.gradient,
        accentColor: item.accentColor || fallback.accentColor,
        active: item.active !== false,
      };
    });

    if (cleaned.length < 4) {
      toast.error("Keep at least 4 hero carousel slides before saving.");
      return;
    }

    if (cleaned.filter((item) => item.active !== false).length < 4) {
      toast.error("Keep at least 4 live slides visible on the hero carousel.");
      return;
    }

    if (cleaned.some((item) => !item.title && !item.image_url)) {
      toast.error("Every slide needs either a photo or a headline.");
      return;
    }

    if (cleaned.some((item) => !validateOptionalUrl(item.image_url))) {
      toast.error("Every slide image URL must start with https://, http://, or /.");
      return;
    }

    setSaving(true);
    try {
      await updateHomeConfig({
        ...homeConfig,
        about_text: serializeHeroCarousel(cleaned),
      });
      setDraftItems(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="relative bg-white/[0.04] backdrop-blur-[14px] border-t border-dotted border-white/[0.22] p-6 md:p-8 space-y-6">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] bg-[#0e76ff]"
      />
      <div className="flex flex-wrap justify-between items-start gap-4 border-b border-dotted border-white/[0.16] pb-5">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="font-sans text-2xl md:text-[26px] font-normal tracking-[-0.025em] text-white">
              Collapsing Hero Carousel Photos
            </h2>
            {hasChanges && (
              <span className="px-2 py-0.5 bg-amber-500/15 border-l-2 border-amber-400 text-amber-300 font-mono text-[10px] font-bold uppercase tracking-wider">
                Unsaved Changes
              </span>
            )}
          </div>
          <p className="font-sans text-[14px] text-[#dce8f8]/82 leading-relaxed mt-1.5 max-w-3xl">
            Manage morphing 4:3 hero photos and taglines — minimum 4 live slides required, add as
            many as you like ({activeItems.length} visible of {items.length}). Stored in
            home_config.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={addItem}
            className="ui-button secondary allow-parent-hover has-icon shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
          >
            <span className="content btn-secondary theme-dark !backdrop-blur-none">
              <span className="btn-content">
                <span>ADD SLIDE</span>
                <span>ADD SLIDE</span>
              </span>
            </span>
            <span className="icon btn-secondary theme-dark !backdrop-blur-none shrink-0">
              <span className="btn-icon-roll">
                <span>
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <span>
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </span>
            </span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="ui-button primary allow-parent-hover has-icon shrink-0 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
          >
            <span className="content btn-primary theme-dark">
              <span className="btn-content">
                <span>{saving ? "SAVING..." : "SAVE CAROUSEL"}</span>
                <span>{saving ? "SAVING..." : "SAVE CAROUSEL"}</span>
              </span>
            </span>
            <span className="icon btn-accent shrink-0">
              <span className="btn-icon-roll">
                <span>
                  <Save className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <span>
                  <Save className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </span>
            </span>
          </button>
        </div>
      </div>

      {/* Live Preview */}
      {previewSlide && (
        <div className="p-4 md:p-5 bg-gradient-to-br from-[#041328] via-[#0a4084] to-[#1e5bb0] border border-white/10">
          <div className="font-mono text-[10px] uppercase tracking-[1.4px] text-white/70 mb-2.5">
            LIVE CAROUSEL PREVIEW (FIRST VISIBLE SLIDE)
          </div>
          <div
            className={`relative max-w-[360px] h-[220px] p-5 flex flex-col justify-between border border-dashed border-white/25 overflow-hidden ${
              previewImageUrl ? "bg-[#031126]" : `bg-gradient-to-br ${previewSlide.gradient}`
            }`}
          >
            {previewImageUrl && (
              <>
                <Image
                  src={previewImageUrl}
                  alt={previewSlide.title || previewSlide.tag}
                  fill
                  sizes="360px"
                  unoptimized={previewImageUrl.startsWith("data:")}
                  className="object-cover object-center z-0"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[1]"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(2,10,26,0.58) 0%, rgba(2,10,26,0.16) 44%, rgba(2,10,26,0.86) 100%)",
                  }}
                />
              </>
            )}
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="text-[10px] font-mono tracking-[1.2px] text-white/90 font-semibold px-2 py-0.5 bg-black/45 border border-white/15 uppercase truncate">
                {previewSlide.tag || "01 // SHAIDS"}
              </span>
              <span className="flex items-center gap-1.5 text-[10px] font-mono text-white/80 shrink-0">
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: previewSlide.accentColor }}
                />
                LIVE
              </span>
            </div>
            <div className={`relative z-10 ${previewImageUrl ? "mt-auto" : "my-auto"}`}>
              {previewSlide.title && (
                <div className="text-lg font-bold tracking-tight text-white font-sans">
                  {previewSlide.title}
                </div>
              )}
              {previewSlide.subtitle && (
                <div className="text-xs font-mono text-white/85 mt-1 flex items-center gap-2">
                  <span
                    className="w-1 h-3 inline-block shrink-0"
                    style={{ backgroundColor: previewSlide.accentColor }}
                  />
                  <span>{previewSlide.subtitle}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Editable Slides */}
      <div className="space-y-4">
        {items.map((item, idx) => {
          const isHidden = item.active === false;
          return (
            <div
              key={item.id}
              className={`p-4 md:p-5 border bg-[#080d1a] space-y-4 font-mono text-xs transition-opacity ${
                isHidden ? "border-[#262626] opacity-65" : "border-white/15"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#262626] pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="px-2 py-0.5 bg-white/10 text-white font-bold">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[#a3a3a3] uppercase">
                    {isHidden ? "Hidden from hero" : "Visible on hero"}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    aria-label={`Move slide ${idx + 1} up`}
                    className="p-1.5 border border-[#262626] text-[#a3a3a3] hover:text-white hover:border-[#0e76ff] disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    aria-label={`Move slide ${idx + 1} down`}
                    className="p-1.5 border border-[#262626] text-[#a3a3a3] hover:text-white hover:border-[#0e76ff] disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleItemActive(item.id, isHidden)}
                    disabled={!isHidden && activeItems.length <= 4}
                    title={
                      !isHidden && activeItems.length <= 4
                        ? "Minimum 4 live slides required"
                        : isHidden
                          ? "Show slide on hero"
                          : "Hide slide from hero"
                    }
                    aria-label={isHidden ? "Show slide" : "Hide slide"}
                    className={`px-2.5 py-1.5 border inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-colors ${
                      isHidden
                        ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
                        : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                    }`}
                  >
                    {isHidden ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" /> HIDDEN
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" /> LIVE
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={items.length <= 4}
                    title={
                      items.length <= 4
                        ? "Minimum 4 slides required"
                        : `Delete slide ${idx + 1}`
                    }
                    onClick={() => removeItem(item.id)}
                    aria-label={`Delete slide ${idx + 1}`}
                    className="p-1.5 border border-red-500/35 bg-red-500/10 text-red-400 hover:bg-red-500/20 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <CropImageField
                label="SLIDE PHOTO (4:3, OPTIONAL — FALLS BACK TO BLUE GRADIENT)"
                value={item.image_url || ""}
                onChange={(url) => updateItem(item.id, { image_url: url })}
                aspectRatio={4 / 3}
                placeholder="Upload via Crop & Upload or paste https://..."
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#a3a3a3] mb-1.5">
                    TOP TAG (e.g. 01 // COMMITTEE MOMENTS)
                  </label>
                  <input
                    type="text"
                    value={item.tag}
                    maxLength={40}
                    placeholder="01 // COMMITTEE MOMENTS"
                    onChange={(e) => updateItem(item.id, { tag: e.target.value })}
                    className="w-full bg-[#02040a] border border-[#262626] text-white px-3.5 py-2 focus:border-[#0e76ff] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[#a3a3a3] mb-1.5">ACCENT &amp; FALLBACK TONE</label>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {ACCENT_PRESETS.map((preset) => {
                      const active = item.accentColor === preset.color;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() =>
                            updateItem(item.id, {
                              accentColor: preset.color,
                              gradient: preset.gradient,
                            })
                          }
                          aria-pressed={active}
                          className={`px-2.5 py-1.5 border inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider cursor-pointer transition-colors ${
                            active
                              ? "border-white text-white bg-white/10"
                              : "border-[#262626] text-[#a3a3a3] hover:text-white"
                          }`}
                        >
                          <span
                            className="w-2.5 h-2.5 inline-block"
                            style={{ backgroundColor: preset.color }}
                          />
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <label className="block text-[#a3a3a3] mb-1.5">HEADLINE</label>
                  <input
                    type="text"
                    value={item.title}
                    maxLength={80}
                    placeholder="Vectors Tech Fest Crew"
                    onChange={(e) => updateItem(item.id, { title: e.target.value })}
                    className="w-full bg-[#02040a] border border-[#262626] text-white px-3.5 py-2 focus:border-[#0e76ff] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[#a3a3a3] mb-1.5">SUBTITLE</label>
                  <input
                    type="text"
                    value={item.subtitle}
                    maxLength={100}
                    placeholder="The visionaries & organizers behind Vectors 2026"
                    onChange={(e) => updateItem(item.id, { subtitle: e.target.value })}
                    className="w-full bg-[#02040a] border border-[#262626] text-white px-3.5 py-2 focus:border-[#0e76ff] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
