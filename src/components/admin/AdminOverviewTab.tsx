"use client";

import { useState } from "react";
import Image from "next/image";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { useContent, type HomeConfig } from "@/context/content-context";
import { sanitizeSafeUrl, validateOptionalUrl } from "@/lib/utils";
import { CropImageField } from "./AdminMediaFields";
import AdminHeroNewsManager from "./AdminHeroNewsManager";
import AdminHeroCarouselManager from "./AdminHeroCarouselManager";
import AdminPreviewFrame from "./AdminPreviewFrame";

export default function AdminOverviewTab() {
  const { events, team, staff, resources, homeConfig, updateHomeConfig } = useContent();
  const [formState, setFormState] = useState<HomeConfig | null>(null);

  const localHomeConfig = formState ?? homeConfig;
  const setLocalHomeConfig = (updater: HomeConfig) => setFormState(updater);

  const totalNonFestEvents = events.filter(
    (e) =>
      e.category !== "Flagship Fest" &&
      e.category !== "Fest" &&
      e.type !== "Fest" &&
      e.type !== "Flagship"
  ).length;

  const handleSaveHomeConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    const urlFields = [
      localHomeConfig.image_events,
      localHomeConfig.image_team,
      localHomeConfig.image_resources,
      localHomeConfig.image_staff,
    ];
    if (urlFields.some((u) => !validateOptionalUrl(u))) {
      toast.error("All showcase image URLs must start with https://, http://, or /.");
      return;
    }

    await updateHomeConfig({
      ...localHomeConfig,
      announcement_text: homeConfig.announcement_text,
      about_text: homeConfig.about_text,
    });
    setFormState(null);
  };

  return (
    <div className="space-y-12">
      {/* 4 Architectural Unboxed Live KPI Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
        {[
          { label: "TOTAL EVENTS", value: totalNonFestEvents },
          { label: "STUDENT COMMITTEE", value: team.length },
          { label: "FACULTY & STAFF", value: staff.length },
          { label: "LEARNING RESOURCES", value: resources.length },
        ].map((metric) => (
          <div
            key={metric.label}
            className="relative pt-5 border-t border-dotted border-white/[0.2]"
          >
            <span
              aria-hidden="true"
              className="absolute top-[-3px] left-0 w-[6px] h-[6px] bg-[#0e76ff]"
            />
            <div className="font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] text-[#8a98ab] mb-2">
              {metric.label}
            </div>
            <div className="font-sans text-4xl md:text-5xl font-normal tracking-[-0.04em] text-white tabular-nums leading-none">
              {metric.value}
            </div>
          </div>
        ))}
      </div>

      {/* Hero News & Live Updates Manager */}
      <AdminHeroNewsManager />

      {/* Collapsing Hero Carousel Morphing Photos Manager */}
      <AdminHeroCarouselManager />

      {/* Home Page Photo & Config Manager */}
      <form
        onSubmit={(e) => void handleSaveHomeConfig(e)}
        className="relative bg-white/[0.04] backdrop-blur-[14px] border-t border-dotted border-white/[0.22] p-6 md:p-8 space-y-8"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] bg-[#0e76ff]"
        />

        <div className="flex flex-wrap justify-between items-start gap-4 border-b border-dotted border-white/[0.16] pb-5">
          <div>
            <h2 className="font-sans text-2xl md:text-[26px] font-normal tracking-[-0.025em] text-white">
              Home Page Photo &amp; Gallery Manager
            </h2>
            <p className="font-sans text-[14px] text-[#dce8f8]/82 leading-relaxed mt-1.5">
              Manage 16:9 showcase images stored in home_config.
            </p>
          </div>
          <button
            type="submit"
            className="ui-button primary allow-parent-hover has-icon shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
          >
            <span className="content btn-primary theme-dark">
              <span className="btn-content">
                <span>SAVE HOME GALLERY</span>
                <span>SAVE HOME GALLERY</span>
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

        <AdminPreviewFrame
          label="LIVE HOME CAROUSEL PREVIEW (FEATURE NARRATIVE CARDS 03, 05, 07, 08)"
          href="/"
          hrefLabel="VIEW HOME"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              {
                num: "03",
                eyebrow: "EVENTS",
                title: "Explore Events",
                img: sanitizeSafeUrl(localHomeConfig.image_events),
                tint: "from-[#0a2f6e]/75 to-[#061838]/92",
              },
              {
                num: "05",
                eyebrow: "COMMITTEE",
                title: "Meet the Team",
                img: sanitizeSafeUrl(localHomeConfig.image_team),
                tint: "from-[#071f47]/75 to-[#030e24]/92",
              },
              {
                num: "07",
                eyebrow: "KNOWLEDGE BASE",
                title: "Curated Resources",
                img: sanitizeSafeUrl(localHomeConfig.image_resources),
                tint: "from-[#0e408a]/70 to-[#061d45]/92",
              },
              {
                num: "08",
                eyebrow: "FACULTY",
                title: "Faculty & Staff",
                img: sanitizeSafeUrl(localHomeConfig.image_staff),
                tint: "from-[#050d1c]/70 to-[#02050c]/95",
              },
            ].map((card) => (
              <div
                key={card.num}
                className="relative aspect-[16/10] overflow-hidden bg-[#031126] border border-white/15 flex flex-col justify-between p-3"
              >
                {card.img && (
                  <Image
                    src={card.img}
                    alt={card.title}
                    fill
                    sizes="280px"
                    unoptimized={card.img.startsWith("data:")}
                    className="object-cover z-0"
                  />
                )}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b ${card.tint}`}
                />
                <div className="relative z-10 font-mono text-[9.5px] uppercase tracking-[1.2px] text-white/80">
                  {card.num} · {card.eyebrow}
                </div>
                <div className="relative z-10 font-sans text-[13.5px] font-medium text-white leading-tight">
                  {card.title}
                </div>
              </div>
            ))}
          </div>
        </AdminPreviewFrame>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-xs">
          <CropImageField
            label="EVENTS SHOWCASE PHOTO (16:9)"
            value={localHomeConfig.image_events || ""}
            onChange={(url) => setLocalHomeConfig({ ...localHomeConfig, image_events: url })}
            aspectRatio={16 / 9}
          />
          <CropImageField
            label="TEAM SHOWCASE PHOTO (16:9)"
            value={localHomeConfig.image_team || ""}
            onChange={(url) => setLocalHomeConfig({ ...localHomeConfig, image_team: url })}
            aspectRatio={16 / 9}
          />
          <CropImageField
            label="RESOURCES SHOWCASE PHOTO (16:9)"
            value={localHomeConfig.image_resources || ""}
            onChange={(url) => setLocalHomeConfig({ ...localHomeConfig, image_resources: url })}
            aspectRatio={16 / 9}
          />
          <CropImageField
            label="FACULTY & STAFF SHOWCASE PHOTO (16:9)"
            value={localHomeConfig.image_staff || ""}
            onChange={(url) => setLocalHomeConfig({ ...localHomeConfig, image_staff: url })}
            aspectRatio={16 / 9}
          />
        </div>
      </form>
    </div>
  );
}
