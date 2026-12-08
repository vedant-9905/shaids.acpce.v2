"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { useContent, type HomeConfig } from "@/context/content-context";
import { validateOptionalUrl } from "@/lib/utils";
import { CropImageField } from "./AdminMediaFields";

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

    await updateHomeConfig(localHomeConfig);
    setFormState(null);
  };

  return (
    <div className="space-y-12">
      {/* 4 Live Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
        <div className="card-frosted p-6 border border-white/10">
          <div className="mono-small text-[#a3a3a3] mb-1">TOTAL EVENTS</div>
          <div className="text-3xl font-bold font-sans text-white">{totalNonFestEvents}</div>
        </div>
        <div className="card-frosted p-6 border border-white/10">
          <div className="mono-small text-[#a3a3a3] mb-1">STUDENT COMMITTEE</div>
          <div className="text-3xl font-bold font-sans text-white">{team.length}</div>
        </div>
        <div className="card-frosted p-6 border border-white/10">
          <div className="mono-small text-[#a3a3a3] mb-1">FACULTY &amp; STAFF</div>
          <div className="text-3xl font-bold font-sans text-white">{staff.length}</div>
        </div>
        <div className="card-frosted p-6 border border-white/10">
          <div className="mono-small text-[#a3a3a3] mb-1">LEARNING RESOURCES</div>
          <div className="text-3xl font-bold font-sans text-white">{resources.length}</div>
        </div>
      </div>

      {/* Home Page Photo & Config Manager */}
      <form
        onSubmit={(e) => void handleSaveHomeConfig(e)}
        className="card-frosted p-6 md:p-8 border border-white/10 space-y-8"
      >
        <div className="flex flex-wrap justify-between items-center gap-4 border-b border-[#262626] pb-4">
          <div>
            <h2 className="text-2xl font-bold font-sans text-white">
              Home Page Photo &amp; Gallery Manager
            </h2>
            <p className="text-xs font-mono text-[#a3a3a3] mt-1">
              Manage 16:9 showcase images and department metadata stored in home_config.
            </p>
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-[#0e76ff] text-white font-mono text-xs font-bold flex items-center gap-2 hover:bg-[#0062df] cursor-pointer"
          >
            <Save className="w-4 h-4" /> SAVE HOME GALLERY
          </button>
        </div>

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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-xs pt-6 border-t border-[#262626]">
          <div>
            <label className="block text-[#a3a3a3] mb-2">HERO HEADLINE</label>
            <input
              type="text"
              value={localHomeConfig.hero_headline || ""}
              onChange={(e) =>
                setLocalHomeConfig({ ...localHomeConfig, hero_headline: e.target.value })
              }
              className="w-full bg-[#080d1a] border border-[#262626] text-white px-4 py-2.5"
            />
          </div>
          <div>
            <label className="block text-[#a3a3a3] mb-2">ANNOUNCEMENT BANNER TEXT</label>
            <input
              type="text"
              value={localHomeConfig.announcement_text || ""}
              onChange={(e) =>
                setLocalHomeConfig({ ...localHomeConfig, announcement_text: e.target.value })
              }
              className="w-full bg-[#080d1a] border border-[#262626] text-white px-4 py-2.5"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-[#a3a3a3] mb-2">HERO SUBTITLE</label>
            <input
              type="text"
              value={localHomeConfig.hero_subtitle || ""}
              onChange={(e) =>
                setLocalHomeConfig({ ...localHomeConfig, hero_subtitle: e.target.value })
              }
              className="w-full bg-[#080d1a] border border-[#262626] text-white px-4 py-2.5"
            />
          </div>
        </div>
      </form>
    </div>
  );
}
