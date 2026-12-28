import crypto from "node:crypto";
import {
  checkDistributedRateLimit,
  getClientIp,
  getSupabaseAdmin,
  isSameOriginRequest,
  noStoreJson,
  parseBoundedJson,
  verifyAdminCaller,
} from "@/lib/supabase-admin";

const BUCKET_NAME = "shaids-assets";
const MAX_IMAGE_BYTES = 6 * 1024 * 1024;

function extractGoogleSheetInfo(rawUrl: string): { sheetId: string; gid: string | null } | null {
  try {
    const u = new URL(rawUrl.trim());
    if (u.protocol !== "https:" || u.hostname !== "docs.google.com") return null;
    const match = u.pathname.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
    if (!match) return null;
    const gidFromQuery = u.searchParams.get("gid");
    const gidFromHash = u.hash.match(/gid=([0-9]+)/)?.[1] || null;
    const gid = gidFromQuery || gidFromHash;
    if (gid && !/^[0-9]+$/.test(gid)) return null;
    return { sheetId: match[1], gid };
  } catch {
    return null;
  }
}

function extractDriveFileId(rawUrl: string): string | null {
  try {
    const u = new URL(rawUrl.trim());
    if (u.protocol !== "https:") return null;
    if (u.hostname !== "drive.google.com" && u.hostname !== "docs.google.com") return null;
    const idParam = u.searchParams.get("id");
    if (idParam && /^[a-zA-Z0-9_-]+$/.test(idParam)) return idParam;
    const pathMatch = u.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    return pathMatch ? pathMatch[1] : null;
  } catch {
    return null;
  }
}

function extFromContentType(contentType: string): string {
  const lower = contentType.toLowerCase();
  if (lower.includes("png")) return "png";
  if (lower.includes("webp")) return "webp";
  if (lower.includes("gif")) return "gif";
  return "jpg";
}

/**
 * Authenticated admin endpoint for:
 * 1) Fetching public Google Sheet CSV exports (`fetch-sheet`)
 * 2) Transferring public Google Drive portrait images into Supabase Storage (`transfer-drive-image`)
 */
export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return noStoreJson({ error: "Cross-origin requests are not allowed." }, 403);
  }

  const rate = await checkDistributedRateLimit(`import-sheet:${getClientIp(req)}`, 60, 60_000);
  if (!rate.allowed) {
    return noStoreJson({ error: "Too many import requests." }, 429, {
      "Retry-After": String(rate.retryAfterSec),
    });
  }

  const caller = await verifyAdminCaller(req);
  if (!caller.ok) {
    return noStoreJson({ error: caller.error }, caller.status);
  }

  const parsed = await parseBoundedJson(req, 16_384);
  if (!parsed.ok) {
    return noStoreJson({ error: parsed.error }, parsed.status);
  }

  const body = (parsed.data ?? {}) as {
    action?: unknown;
    sheetUrl?: unknown;
    driveUrl?: unknown;
  };
  const { action } = body;

  if (action === "fetch-sheet") {
    if (typeof body.sheetUrl !== "string") {
      return noStoreJson({ error: "sheetUrl is required." }, 400);
    }
    const info = extractGoogleSheetInfo(body.sheetUrl);
    if (!info) {
      return noStoreJson(
        { error: "Enter a valid https://docs.google.com/spreadsheets/d/... URL." },
        400
      );
    }

    const exportUrl = `https://docs.google.com/spreadsheets/d/${info.sheetId}/export?format=csv${
      info.gid ? `&gid=${info.gid}` : ""
    }`;

    try {
      const res = await fetch(exportUrl, {
        headers: { Accept: "text/csv,text/plain;q=0.9" },
        redirect: "follow",
        cache: "no-store",
      });
      const contentType = res.headers.get("content-type") || "";
      const text = await res.text();

      if (!res.ok || contentType.includes("text/html") || text.trimStart().startsWith("<!DOCTYPE")) {
        return noStoreJson(
          {
            error:
              "Google Sheet is not publicly readable. Set Share -> Anyone with the link (Viewer), or download it as CSV.",
          },
          400
        );
      }

      return noStoreJson({ ok: true, csv: text }, 200);
    } catch {
      return noStoreJson({ error: "Could not reach Google Sheets." }, 502);
    }
  }

  if (action === "transfer-drive-image") {
    if (typeof body.driveUrl !== "string") {
      return noStoreJson({ error: "driveUrl is required." }, 400);
    }
    const fileId = extractDriveFileId(body.driveUrl);
    if (!fileId) {
      return noStoreJson({ error: "Not a recognized Google Drive file URL." }, 400);
    }

    const admin = getSupabaseAdmin();
    if (!admin) {
      return noStoreJson({ error: "Supabase service role is not configured." }, 503);
    }

    try {
      const downloadUrl = `https://drive.google.com/uc?export=download&id=${fileId}`;
      const res = await fetch(downloadUrl, { redirect: "follow", cache: "no-store" });
      const contentType = res.headers.get("content-type") || "";
      if (!res.ok || !contentType.toLowerCase().startsWith("image/")) {
        return noStoreJson(
          { error: "Drive file is private or not an image (share folder as Anyone with link)." },
          400
        );
      }

      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.byteLength === 0 || buf.byteLength > MAX_IMAGE_BYTES) {
        return noStoreJson({ error: "Drive image is empty or exceeds 6MB." }, 400);
      }

      const ext = extFromContentType(contentType);
      const storagePath = `team/${crypto.randomUUID()}.${ext}`;
      const { error: uploadErr } = await admin.storage
        .from(BUCKET_NAME)
        .upload(storagePath, buf, { contentType, upsert: false });

      if (uploadErr) {
        return noStoreJson({ error: uploadErr.message }, 500);
      }

      const { data: pub } = admin.storage.from(BUCKET_NAME).getPublicUrl(storagePath);
      return noStoreJson({ ok: true, url: pub.publicUrl }, 200);
    } catch {
      return noStoreJson({ error: "Failed to transfer image from Google Drive." }, 502);
    }
  }

  return noStoreJson({ error: "Unsupported action." }, 400);
}
