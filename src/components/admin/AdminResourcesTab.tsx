"use client";

import { useState } from "react";
import { ArrowUpRight, Download, Edit3, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useContent, type ResourceItem } from "@/context/content-context";
import { generateUUID } from "@/lib/supabase";
import { sanitizeSafeUrl, validateOptionalUrl } from "@/lib/utils";
import { AdminModalShell, ConfirmDeleteDialog } from "./AdminMediaFields";
import AdminPreviewFrame from "./AdminPreviewFrame";
import { AdminActionButton, AdminSectionHeader } from "./AdminUi";

type ResourceModalState = Partial<ResourceItem> & { rawTags?: string };

export default function AdminResourcesTab() {
  const { resources, saveResource, deleteResource } = useContent();
  const [modal, setModal] = useState<ResourceModalState | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ResourceItem | null>(null);

  const openModal = (res?: ResourceItem) => {
    if (!res) {
      setModal({ category: "Notes", rawTags: "" });
      return;
    }
    setModal({
      ...res,
      rawTags: (res.tags || []).join(", "),
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modal?.title?.trim() || !modal.link?.trim()) {
      toast.error("Title and Resource Link are required!");
      return;
    }
    if (!validateOptionalUrl(modal.link)) {
      toast.error("Resource Link must start with https://, http://, or /.");
      return;
    }

    const tags = (modal.rawTags || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    await saveResource({
      id: modal.id || generateUUID(),
      title: modal.title.trim(),
      description: modal.description || "",
      category: modal.category || "Notes",
      author: modal.author || "SHAIDS Team",
      link: modal.link.trim(),
      tags,
    });
    setModal(null);
  };

  const previewResource = resources[0] ?? null;
  const previewLink = sanitizeSafeUrl(previewResource?.link);
  const previewIsFile = Boolean(previewLink && previewLink.startsWith("/"));

  return (
    <div className="space-y-6">
      <AdminSectionHeader
        title="Student Resources"
        count={resources.length}
        description="Manage notes, syllabi, question papers, lab manuals, roadmaps, and code links on /resources."
        actions={
          <AdminActionButton
            label="ADD RESOURCE LINK"
            icon={<Plus className="w-3.5 h-3.5" aria-hidden="true" />}
            onClick={() => openModal()}
          />
        }
      />

      {previewResource && (
        <AdminPreviewFrame
          label="LIVE /RESOURCES CARD PREVIEW (FIRST ENTRY)"
          href="/resources"
          hrefLabel="VIEW /RESOURCES"
        >
          <div className="max-w-[380px]">
            <div className="relative pt-5 border-t border-dotted border-white/25 flex flex-col justify-between gap-4">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-[-3px] left-0 w-[6px] h-[6px] bg-[#0e76ff]"
              />
              <div>
                <p className="font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] text-[#dce8f8]/80">
                  {previewResource.category}
                  {previewResource.author ? ` · ${previewResource.author}` : ""}
                </p>
                <h3 className="font-sans text-[19px] font-medium tracking-[-0.02em] leading-snug text-white mt-2">
                  {previewResource.title}
                </h3>
                <p className="mt-1.5 text-[13.5px] text-[#eaf0f6]/85 leading-relaxed line-clamp-2">
                  {previewResource.description}
                </p>
              </div>
              <div className="flex items-center gap-[2px]">
                <span className="h-[34px] px-4 bg-[#1a2029] text-white font-mono text-[10.5px] font-semibold uppercase tracking-[1.3px] flex items-center">
                  DETAILS
                </span>
                {previewLink && (
                  <span className="inline-flex items-center gap-[2px]">
                    <span className="h-[34px] px-4 bg-[#1a2029] text-white font-mono text-[10.5px] font-semibold uppercase tracking-[1.3px] flex items-center">
                      {previewIsFile ? "DOWNLOAD" : "OPEN"}
                    </span>
                    <span className="w-[34px] h-[34px] bg-[#0e76ff] text-white flex items-center justify-center">
                      {previewIsFile ? (
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </span>
                  </span>
                )}
              </div>
            </div>
          </div>
        </AdminPreviewFrame>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {resources.map((r) => (
          <div
            key={r.id}
            className="card-frosted p-6 border border-white/10 flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="mono-small text-[#0e76ff] text-[10px] mb-1">{r.category}</div>
              <h3 className="text-xl font-bold font-sans text-white">{r.title}</h3>
              <p className="text-[13px] text-[#dce8f8]/78 leading-relaxed mt-1 line-clamp-2">{r.description}</p>
            </div>

            <div className="pt-4 border-t border-[#262626] flex items-center justify-between font-mono text-xs">
              <button
                type="button"
                onClick={() => openModal(r)}
                className="text-[#0e76ff] font-bold flex items-center gap-1 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" /> EDIT
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(r)}
                className="text-red-400 font-bold flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> DELETE
              </button>
            </div>
          </div>
        ))}
      </div>

      <AdminModalShell
        isOpen={Boolean(modal)}
        title={modal?.id ? "Edit Resource" : "Add Resource"}
        onClose={() => setModal(null)}
        onSubmit={(e) => void handleSave(e)}
        submitLabel="SAVE RESOURCE"
      >
        {modal && (
          <>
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[#a3a3a3] mb-1">CATEGORY</label>
                <select
                  value={modal.category || "Notes"}
                  onChange={(e) => setModal({ ...modal, category: e.target.value })}
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                >
                  <option value="Notes">Notes</option>
                  <option value="Syllabus">Syllabus</option>
                  <option value="Question Papers">Question Papers</option>
                  <option value="Lab Manuals">Lab Manuals</option>
                  <option value="Tutorial Video">Tutorial Video</option>
                  <option value="Roadmaps">Roadmaps</option>
                  <option value="Code Repositories">Code Repositories</option>
                </select>
              </div>
              <div>
                <label className="block text-[#a3a3a3] mb-1">AUTHOR / CONTRIBUTOR</label>
                <input
                  type="text"
                  value={modal.author || ""}
                  onChange={(e) => setModal({ ...modal, author: e.target.value })}
                  placeholder="SHAIDS Team"
                  className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#a3a3a3] mb-1">LINK *</label>
              <input
                type="text"
                required
                value={modal.link || ""}
                onChange={(e) => setModal({ ...modal, link: e.target.value })}
                placeholder="https://..."
                className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-[#a3a3a3] mb-1">TAGS (COMMA-SEPARATED)</label>
              <input
                type="text"
                value={modal.rawTags || ""}
                onChange={(e) => setModal({ ...modal, rawTags: e.target.value })}
                placeholder="Python, ML, Notes"
                className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-[#a3a3a3] mb-1">DESCRIPTION</label>
              <textarea
                value={modal.description || ""}
                onChange={(e) => setModal({ ...modal, description: e.target.value })}
                className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2 h-20"
              />
            </div>
          </>
        )}
      </AdminModalShell>

      <ConfirmDeleteDialog
        targetLabel={deleteTarget?.title || null}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (deleteTarget) await deleteResource(deleteTarget.id);
        }}
      />
    </div>
  );
}
