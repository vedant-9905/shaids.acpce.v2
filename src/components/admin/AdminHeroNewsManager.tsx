"use client";

import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Eye,
  EyeOff,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { useContent } from "@/context/content-context";
import { parseHeroNews, serializeHeroNews, type HeroNewsItem } from "@/lib/content-types";
import { validateOptionalUrl } from "@/lib/utils";

const QUICK_LINKS = [
  { label: "Events", value: "/events" },
  { label: "Vectors", value: "/events/fests/vectors" },
  { label: "Kurukshetra", value: "/events/fests/kurukshetra" },
  { label: "Rhythms", value: "/events/fests/rhythms" },
  { label: "Achievements", value: "/about/achievements" },
  { label: "Resources", value: "/resources" },
];

function createNewsId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `news-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function formatTodayLabel(): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
    .format(new Date())
    .toUpperCase();
}

export default function AdminHeroNewsManager() {
  const { homeConfig, updateHomeConfig } = useContent();
  const savedItems = useMemo(
    () => parseHeroNews(homeConfig.announcement_text),
    [homeConfig.announcement_text]
  );

  const [draftItems, setDraftItems] = useState<HeroNewsItem[] | null>(null);
  const [saving, setSaving] = useState(false);

  const items = draftItems ?? savedItems;
  const hasChanges = draftItems !== null;
  const activeItems = items.filter((item) => item.active !== false);
  const previewItem = activeItems[0] ?? null;

  const updateItem = (id: string, patch: Partial<HeroNewsItem>) => {
    setDraftItems((prev) =>
      (prev ?? savedItems).map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const addItem = () => {
    const newItem: HeroNewsItem = {
      id: createNewsId(),
      eyebrow: "UPCOMING",
      date: formatTodayLabel(),
      title: "",
      link: "/events",
      active: true,
    };
    setDraftItems((prev) => [...(prev ?? savedItems), newItem]);
  };

  const removeItem = (id: string) => {
    setDraftItems((prev) => (prev ?? savedItems).filter((item) => item.id !== id));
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
    const cleaned = items.map((item) => ({
      ...item,
      eyebrow: item.eyebrow.trim() || "UPDATE",
      date: item.date.trim(),
      title: item.title.trim(),
      link: item.link.trim() || "/events",
      active: item.active !== false,
    }));

    if (cleaned.some((item) => !item.title)) {
      toast.error("Every update item needs a headline before saving.");
      return;
    }

    if (cleaned.some((item) => !validateOptionalUrl(item.link))) {
      toast.error("Each link must start with /, https://, or http://.");
      return;
    }

    setSaving(true);
    try {
      await updateHomeConfig({
        ...homeConfig,
        announcement_text: serializeHeroNews(cleaned),
      });
      setDraftItems(null);
    } finally {
      setSaving(false);
    }
  };

  const previewIsExternal = Boolean(previewItem && /^https?:\/\//i.test(previewItem.link));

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
              Hero News &amp; Live Updates Box
            </h2>
            {hasChanges && (
              <span className="px-2 py-0.5 bg-amber-500/15 border-l-2 border-amber-400 text-amber-300 font-mono text-[10px] font-bold uppercase tracking-wider">
                Unsaved Changes
              </span>
            )}
          </div>
          <p className="font-sans text-[14px] text-[#dce8f8]/82 leading-relaxed mt-1.5 max-w-3xl">
            Add multiple department updates for the homepage hero carousel with auto-progress sweep
            and prev/next controls ({activeItems.length} visible of {items.length}).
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
                <span>ADD UPDATE</span>
                <span>ADD UPDATE</span>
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
                <span>{saving ? "SAVING..." : "SAVE HERO UPDATES"}</span>
                <span>{saving ? "SAVING..." : "SAVE HERO UPDATES"}</span>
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
      {previewItem && (
        <div className="p-4 md:p-5 bg-gradient-to-br from-[#041328] via-[#0a4084] to-[#1e5bb0] border border-white/10">
          <div className="font-mono text-[10px] uppercase tracking-[1.4px] text-white/70 mb-2.5">
            LIVE HERO PREVIEW (FIRST VISIBLE ITEM)
          </div>
          <div className="max-w-[396px]">
            <div className="flex items-stretch gap-[3px]">
              <div className="relative flex-1 min-w-0 overflow-hidden bg-[#262629]/40 p-4 min-h-[110px] flex flex-col justify-between">
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-0 w-[5px] h-[5px] bg-[#0e76ff] z-20"
                />
                {activeItems.length > 1 && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-[34%] bg-white/[0.08] z-0"
                  />
                )}
                <div className="relative z-10 flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] font-medium tracking-[1.1px] uppercase text-white/75 truncate">
                    {previewItem.eyebrow || "UPDATE"}
                  </span>
                  {previewItem.date && (
                    <span className="font-mono text-[11px] font-medium tracking-[1.1px] uppercase text-white/75 shrink-0">
                      {previewItem.date}
                    </span>
                  )}
                </div>
                <div className="relative z-10 flex items-end justify-between gap-3.5 mt-3.5">
                  <div className="font-sans text-[15px] font-medium text-white leading-[1.32] line-clamp-2">
                    {previewItem.title || "Untitled update headline..."}
                  </div>
                  <span className="w-[36px] h-[36px] shrink-0 bg-white/[0.14] text-white flex items-center justify-center">
                    {previewIsExternal ? (
                      <ArrowUpRight className="w-4 h-4" />
                    ) : (
                      <ArrowRight className="w-4 h-4" />
                    )}
                  </span>
                </div>
              </div>
              {activeItems.length > 1 && (
                <div className="w-[38px] shrink-0 flex flex-col gap-[3px]">
                  <div className="flex-1 bg-[#262629]/40 flex items-center justify-center text-white">
                    <svg
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="square"
                      strokeLinejoin="miter"
                      className="w-3.5 h-3.5"
                      aria-hidden="true"
                    >
                      <path d="M11 3.5H8.25L3.75 8L8.25 12.5H11" />
                    </svg>
                  </div>
                  <div className="flex-1 bg-[#262629]/40 flex items-center justify-center text-white">
                    <svg
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="square"
                      strokeLinejoin="miter"
                      className="w-3.5 h-3.5"
                      aria-hidden="true"
                    >
                      <path d="M5 3.5H7.75L12.25 8L7.75 12.5H5" />
                    </svg>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Editable Items List */}
      {items.length === 0 ? (
        <div className="p-8 border border-dashed border-white/[0.16] bg-[#080d1a] text-center font-sans text-[14px] text-[#dce8f8]/78">
          No hero updates configured. The news box will stay hidden on the homepage until you add an
          update and save.
        </div>
      ) : (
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
                      {isHidden ? "Hidden from homepage" : "Visible on homepage"}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveItem(idx, -1)}
                      aria-label={`Move update ${idx + 1} up`}
                      className="p-1.5 border border-[#262626] text-[#a3a3a3] hover:text-white hover:border-[#0e76ff] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === items.length - 1}
                      onClick={() => moveItem(idx, 1)}
                      aria-label={`Move update ${idx + 1} down`}
                      className="p-1.5 border border-[#262626] text-[#a3a3a3] hover:text-white hover:border-[#0e76ff] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateItem(item.id, { active: isHidden })}
                      aria-label={isHidden ? "Show update" : "Hide update"}
                      className={`px-2.5 py-1.5 border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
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
                      onClick={() => removeItem(item.id)}
                      aria-label={`Delete update ${idx + 1}`}
                      className="p-1.5 border border-red-500/35 bg-red-500/10 text-red-400 hover:bg-red-500/20 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[#a3a3a3] mb-1.5">
                      TAG / EYEBROW (e.g. UPCOMING, LIVE, PAST)
                    </label>
                    <input
                      type="text"
                      value={item.eyebrow}
                      maxLength={32}
                      placeholder="UPCOMING"
                      onChange={(e) => updateItem(item.id, { eyebrow: e.target.value })}
                      className="w-full bg-[#02040a] border border-[#262626] text-white px-3.5 py-2 focus:border-[#0e76ff] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[#a3a3a3] mb-1.5">
                      DATE / STATUS LABEL
                    </label>
                    <input
                      type="text"
                      value={item.date}
                      maxLength={28}
                      placeholder="AUG 10, 2026"
                      onChange={(e) => updateItem(item.id, { date: e.target.value })}
                      className="w-full bg-[#02040a] border border-[#262626] text-white px-3.5 py-2 focus:border-[#0e76ff] focus:outline-none"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[#a3a3a3] mb-1.5">
                      HEADLINE (2 LINES MAX ON HERO)
                    </label>
                    <input
                      type="text"
                      value={item.title}
                      maxLength={120}
                      placeholder="VECTORS 2026: National AI Hackathon & Tech Fest Announced"
                      onChange={(e) => updateItem(item.id, { title: e.target.value })}
                      className="w-full bg-[#02040a] border border-[#262626] text-white px-3.5 py-2 focus:border-[#0e76ff] focus:outline-none"
                    />
                  </div>
                  <div className="md:col-span-2 space-y-2">
                    <label className="block text-[#a3a3a3]">
                      LINK URL (INTERNAL /PATH OR HTTPS://)
                    </label>
                    <input
                      type="text"
                      value={item.link}
                      placeholder="/events"
                      onChange={(e) => updateItem(item.id, { link: e.target.value })}
                      className="w-full bg-[#02040a] border border-[#262626] text-white px-3.5 py-2 focus:border-[#0e76ff] focus:outline-none"
                    />
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {QUICK_LINKS.map((preset) => (
                        <button
                          key={preset.value}
                          type="button"
                          onClick={() => updateItem(item.id, { link: preset.value })}
                          className={`px-2 py-1 border text-[10px] uppercase tracking-wider cursor-pointer transition-colors ${
                            item.link === preset.value
                              ? "border-[#0e76ff] bg-[#0e76ff]/20 text-white"
                              : "border-[#262626] bg-[#05080f] text-[#a3a3a3] hover:text-white hover:border-white/30"
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
