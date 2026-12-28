"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Download, FileSpreadsheet, Link2 } from "lucide-react";
import { toast } from "sonner";
import type { AcademicYear, TeamMember } from "@/context/content-context";
import { generateUUID, supabase } from "@/lib/supabase";
import { normalizeAcademicYear, validateOptionalUrl } from "@/lib/utils";
import { AdminModalShell } from "./AdminMediaFields";

interface BulkCommitteeImportModalProps {
  defaultAcademicYear: AcademicYear;
  onSaveMember: (member: TeamMember) => Promise<void>;
  onClose: () => void;
}

interface ParsedCommitteeRow {
  rowNum: number;
  name: string;
  role: string;
  category: string;
  academicYear: string;
  graduation_year: string;
  image_url: string;
  email: string;
  github: string;
  linkedin: string;
  instagram: string;
  skills: string[];
  achievements: string[];
  bio: string;
  errors: string[];
  isDriveImage: boolean;
}

const VALID_CATEGORIES = new Set(["Core Committee", "Tech Team", "Operations"]);

const SAMPLE_CSV = [
  "name,role,category,academicYear,graduation_year,image_url,email,github,linkedin,instagram,skills,achievements,bio",
  '"Aarav Sharma","President","Core Committee","2026-27","2026","https://drive.google.com/open?id=EXAMPLE_ID","aarav@acpce.ac.in","https://github.com/aarav","https://linkedin.com/in/aarav","","Python, PyTorch, Next.js","SIH Finalist 2025","Leading SHAIDS technical and student initiatives."',
].join("\n");

function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field.trim());
      field = "";
    } else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field.trim());
      if (row.some((cell) => cell !== "")) rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }

  row.push(field.trim());
  if (row.some((cell) => cell !== "")) rows.push(row);
  return rows;
}

function normalizeHeaderKey(raw: string): keyof TeamMember | "skip" {
  const k = raw.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!k || k === "timestamp" || k === "submittedat") return "skip";
  if (k === "name" || k === "fullname" || k === "studentname" || k === "membername") return "name";
  if (k === "role" || k === "position" || k === "designation" || k === "post" || k === "roledesignation")
    return "role";
  if (k === "category" || k === "team" || k === "division" || k === "wing") return "category";
  if (k === "academicyear" || k === "committeeyear" || k === "ay" || k === "year")
    return "academicYear";
  if (k === "graduationyear" || k === "gradyear" || k === "passingyear" || k === "batch")
    return "graduation_year";
  if (
    k === "imageurl" ||
    k === "photo" ||
    k === "profilephoto" ||
    k === "portrait" ||
    k === "portraitphoto" ||
    k === "uploadphoto" ||
    k === "photourl" ||
    k === "image"
  ) {
    return "image_url";
  }
  if (k === "email" || k === "emailaddress" || k === "mail") return "email";
  if (k === "github" || k === "githuburl" || k === "githublink") return "github";
  if (k === "linkedin" || k === "linkedinurl" || k === "linkedinlink") return "linkedin";
  if (k === "instagram" || k === "instagramurl" || k === "instagramlink" || k === "insta")
    return "instagram";
  if (k === "skills" || k === "technicalskills" || k === "techstack") return "skills";
  if (k === "achievements" || k === "awards") return "achievements";
  if (k === "bio" || k === "about" || k === "description" || k === "shortbio") return "bio";
  return "skip";
}

function isGoogleDriveUrl(url: string): boolean {
  try {
    const u = new URL(url.trim());
    return u.hostname === "drive.google.com" || (u.hostname === "docs.google.com" && u.pathname.includes("/file/"));
  } catch {
    return false;
  }
}

function splitCommaList(val: string): string[] {
  return val
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function normalizeCategory(raw: string): string {
  const trimmed = raw.trim();
  if (VALID_CATEGORIES.has(trimmed)) return trimmed;
  const lower = trimmed.toLowerCase();
  if (lower.includes("tech")) return "Tech Team";
  if (lower.includes("oper")) return "Operations";
  return "Core Committee";
}

export function BulkCommitteeImportModal({
  defaultAcademicYear,
  onSaveMember,
  onClose,
}: BulkCommitteeImportModalProps) {
  const [sheetUrl, setSheetUrl] = useState("");
  const [csvText, setCsvText] = useState("");
  const [fetchingSheet, setFetchingSheet] = useState(false);
  const [importing, setImporting] = useState(false);
  const [transferDriveImages, setTransferDriveImages] = useState(true);
  const [progress, setProgress] = useState<string>("");

  const parsedRows = useMemo<ParsedCommitteeRow[]>(() => {
    if (!csvText.trim()) return [];
    const matrix = parseCsvRows(csvText);
    if (matrix.length < 2) return [];

    const headers = matrix[0].map(normalizeHeaderKey);
    return matrix.slice(1).map((cells, idx) => {
      const record: Record<string, string> = {};
      headers.forEach((key, colIdx) => {
        if (key !== "skip" && cells[colIdx] !== undefined && !record[key]) {
          record[key] = cells[colIdx];
        }
      });

      const name = (record.name || "").trim();
      const role = (record.role || "").trim();
      const rawAcademicYear = (record.academicYear || "").trim();
      const image_url = (record.image_url || "").trim();
      const github = (record.github || "").trim();
      const linkedin = (record.linkedin || "").trim();
      const instagram = (record.instagram || "").trim();

      const errors: string[] = [];
      if (!name) errors.push("Name * required");
      if (!role) errors.push("Role * required");
      if (!rawAcademicYear) errors.push("Committee Year * required");
      if (!validateOptionalUrl(image_url)) errors.push("Invalid image URL");
      if (!validateOptionalUrl(github)) errors.push("Invalid GitHub URL");
      if (!validateOptionalUrl(linkedin)) errors.push("Invalid LinkedIn URL");
      if (!validateOptionalUrl(instagram)) errors.push("Invalid Instagram URL");

      return {
        rowNum: idx + 2,
        name,
        role,
        category: normalizeCategory(record.category || "Core Committee"),
        academicYear: rawAcademicYear
          ? normalizeAcademicYear(rawAcademicYear)
          : defaultAcademicYear,
        graduation_year: (record.graduation_year || "2026").trim(),
        image_url,
        email: (record.email || "").trim(),
        github,
        linkedin,
        instagram,
        skills: splitCommaList(record.skills || ""),
        achievements: splitCommaList(record.achievements || ""),
        bio: (record.bio || "").trim(),
        errors,
        isDriveImage: isGoogleDriveUrl(image_url),
      };
    });
  }, [csvText, defaultAcademicYear]);

  const validRows = useMemo(() => parsedRows.filter((r) => r.errors.length === 0), [parsedRows]);
  const invalidCount = parsedRows.length - validRows.length;

  const getAccessToken = async (): Promise<string | null> => {
    if (!supabase) return null;
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token || null;
  };

  const handleFetchGoogleSheet = async () => {
    if (!sheetUrl.trim()) {
      toast.error("Paste your Google Sheet link first.");
      return;
    }
    setFetchingSheet(true);
    try {
      const token = await getAccessToken();
      if (!token) {
        toast.error("Admin session expired. Please sign in again.");
        return;
      }
      const res = await fetch("/api/admin/import-sheet", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action: "fetch-sheet", sheetUrl: sheetUrl.trim() }),
      });
      const json = (await res.json()) as { csv?: string; error?: string };
      if (!res.ok || !json.csv) {
        toast.error(json.error || "Could not fetch Google Sheet.");
        return;
      }
      setCsvText(json.csv);
      toast.success("Google Sheet loaded! Review the rows below.");
    } catch {
      toast.error("Network error while fetching Google Sheet.");
    } finally {
      setFetchingSheet(false);
    }
  };

  const handleDownloadTemplate = () => {
    const blob = new Blob([SAMPLE_CSV], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "shaids-student-committee-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async () => {
    if (validRows.length === 0) {
      toast.error("No valid rows to import.");
      return;
    }
    setImporting(true);
    const token = await getAccessToken();
    let importedCount = 0;
    let driveWarnings = 0;

    try {
      for (let i = 0; i < validRows.length; i++) {
        const row = validRows[i];
        setProgress(`Importing ${i + 1}/${validRows.length}: ${row.name}`);

        let finalImageUrl = row.image_url;
        if (transferDriveImages && row.isDriveImage && token) {
          try {
            const res = await fetch("/api/admin/import-sheet", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({ action: "transfer-drive-image", driveUrl: row.image_url }),
            });
            const json = (await res.json()) as { url?: string };
            if (res.ok && json.url) {
              finalImageUrl = json.url;
            } else {
              driveWarnings++;
            }
          } catch {
            driveWarnings++;
          }
        }

        await onSaveMember({
          id: generateUUID(),
          name: row.name,
          role: row.role,
          category: row.category,
          academicYear: row.academicYear as AcademicYear,
          graduation_year: row.graduation_year,
          image_url: finalImageUrl,
          email: row.email,
          github: row.github,
          linkedin: row.linkedin,
          instagram: row.instagram,
          skills: row.skills,
          achievements: row.achievements,
          bio: row.bio,
        });
        importedCount++;
      }

      if (driveWarnings > 0) {
        toast.warning(
          `Imported ${importedCount} member(s). ${driveWarnings} Google Drive photo(s) could not be transferred (check Drive sharing).`
        );
      } else {
        toast.success(`Imported ${importedCount} committee member(s)!`);
      }
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Bulk import failed.");
    } finally {
      setImporting(false);
      setProgress("");
    }
  };

  return (
    <AdminModalShell
      isOpen={true}
      title="Bulk Import Student Committee (Google Sheet / CSV)"
      submitLabel={importing ? "IMPORTING..." : `IMPORT ${validRows.length} MEMBER(S)`}
      onSubmit={(e) => {
        e.preventDefault();
        if (!importing) void handleImport();
      }}
      onClose={() => {
        if (!importing) onClose();
      }}
    >
      <div className="space-y-4 font-mono text-xs">
        <div className="border border-[#0e76ff]/30 bg-[#080d1a] p-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[#0e76ff] font-bold">
              COMPULSORY COLUMNS: NAME * , ROLE / DESIGNATION * , COMMITTEE YEAR *
            </span>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="px-2.5 py-1 border border-[#262626] hover:border-[#0e76ff] text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> CSV TEMPLATE
            </button>
          </div>
          <p className="text-[11px] text-[#a3a3a3] leading-relaxed">
            Optional: category (Core Committee / Tech Team / Operations), academicYear,
            graduation_year, image_url (or Google Form Drive photo link), email, github, linkedin,
            instagram, skills, achievements, bio.
          </p>
        </div>

        <div className="space-y-2">
          <label className="block text-[#a3a3a3]">
            OPTION 1: PASTE GOOGLE SHEET URL (SET SHARE TO &ldquo;ANYONE WITH LINK CAN VIEW&rdquo;)
          </label>
          <div className="flex gap-2">
            <input
              type="url"
              value={sheetUrl}
              onChange={(e) => setSheetUrl(e.target.value)}
              placeholder="https://docs.google.com/spreadsheets/d/..."
              className="flex-1 bg-[#02040a] border border-[#262626] text-white px-3 py-2 focus:outline-none focus:border-[#0e76ff]"
            />
            <button
              type="button"
              disabled={fetchingSheet || importing}
              onClick={() => void handleFetchGoogleSheet()}
              className="px-4 py-2 bg-[#0e76ff] hover:bg-[#0062df] text-white font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shrink-0"
            >
              <Link2 className="w-3.5 h-3.5" />
              {fetchingSheet ? "FETCHING..." : "FETCH SHEET"}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label className="text-[#a3a3a3]">OPTION 2: UPLOAD OR PASTE CSV</label>
            <label className="px-3 py-1.5 border border-[#262626] bg-[#080d1a] hover:border-[#0e76ff] text-white inline-flex items-center gap-1.5 cursor-pointer">
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#0e76ff]" /> UPLOAD .CSV
              <input
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (!f) return;
                  f.text().then(setCsvText).catch(() => toast.error("Could not read CSV file."));
                }}
              />
            </label>
          </div>
          <textarea
            rows={4}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder="Paste CSV content here..."
            className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2 focus:outline-none focus:border-[#0e76ff]"
          />
        </div>

        <label className="inline-flex items-center gap-2 text-[#a3a3a3] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={transferDriveImages}
            onChange={(e) => setTransferDriveImages(e.target.checked)}
            className="accent-[#0e76ff]"
          />
          <span>Auto-transfer public Google Drive photos into Supabase Storage</span>
        </label>

        {parsedRows.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-white font-bold">
                PREVIEW ({validRows.length} READY
                {invalidCount > 0 ? `, ${invalidCount} SKIPPED / MISSING REQUIRED` : ""})
              </span>
              {progress && <span className="text-[#0e76ff]">{progress}</span>}
            </div>
            <div className="max-h-56 overflow-auto border border-[#262626] bg-[#02040a]">
              <table className="w-full text-left border-collapse text-[11px]">
                <thead className="bg-[#080d1a] text-[#a3a3a3] sticky top-0">
                  <tr>
                    <th className="p-2 border-b border-[#262626]">ROW</th>
                    <th className="p-2 border-b border-[#262626]">NAME *</th>
                    <th className="p-2 border-b border-[#262626]">ROLE *</th>
                    <th className="p-2 border-b border-[#262626]">A.Y.</th>
                    <th className="p-2 border-b border-[#262626]">STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {parsedRows.map((row) => {
                    const ok = row.errors.length === 0;
                    return (
                      <tr
                        key={row.rowNum}
                        className={`border-b border-[#262626]/60 ${
                          ok ? "text-white" : "bg-red-950/25 text-red-300"
                        }`}
                      >
                        <td className="p-2 tabular-nums text-[#a3a3a3]">{row.rowNum}</td>
                        <td className="p-2 font-sans">{row.name || "—"}</td>
                        <td className="p-2">{row.role || "—"}</td>
                        <td className="p-2">{row.academicYear}</td>
                        <td className="p-2">
                          {ok ? (
                            <span className="inline-flex items-center gap-1 text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {row.isDriveImage ? "READY (DRIVE PHOTO)" : "READY"}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-red-400">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              {row.errors.join(", ")}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </AdminModalShell>
  );
}
