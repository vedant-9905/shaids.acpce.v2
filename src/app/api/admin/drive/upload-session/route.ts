import {
  ALLOWED_DRIVE_MIME_TYPES,
  createDriveResumableSession,
  ensureDriveFolderPath,
  isGoogleDriveConfigured,
  normalizeDriveFolderPath,
} from "@/lib/google-drive";
import {
  checkDistributedRateLimit,
  getClientIp,
  isSameOriginRequest,
  noStoreJson,
  parseBoundedJson,
  verifyAdminCaller,
} from "@/lib/supabase-admin";

export const runtime = "nodejs";

const MAX_DRIVE_UPLOAD_BYTES = 25 * 1024 * 1024;

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return noStoreJson({ error: "Cross-origin request rejected." }, 403);
  }

  const verified = await verifyAdminCaller(req);
  if (!verified.ok) {
    return noStoreJson({ error: verified.error }, verified.status);
  }

  if (!isGoogleDriveConfigured()) {
    return noStoreJson({ error: "Google Drive storage is not configured." }, 503);
  }

  const rate = await checkDistributedRateLimit(
    `drive-upload:${verified.user.id}:${getClientIp(req)}`,
    60,
    60_000
  );
  if (!rate.allowed) {
    return noStoreJson(
      { error: "Too many upload requests. Please slow down." },
      429,
      { "Retry-After": String(rate.retryAfterSec) }
    );
  }

  const parsed = await parseBoundedJson(req, 4096);
  if (!parsed.ok) {
    return noStoreJson({ error: parsed.error }, parsed.status);
  }

  const fileName = typeof parsed.data.fileName === "string"
    ? parsed.data.fileName.replace(/[^\w.\- ]+/g, "_").trim().slice(0, 140)
    : "";
  const mimeType = typeof parsed.data.mimeType === "string"
    ? parsed.data.mimeType.trim().toLowerCase()
    : "";
  const size = Number(parsed.data.size || 0);
  const rawFolderPath = typeof parsed.data.folderPath === "string"
    ? parsed.data.folderPath
    : "07-resources/files";

  if (!fileName) {
    return noStoreJson({ error: "Missing fileName." }, 400);
  }
  if (!ALLOWED_DRIVE_MIME_TYPES.has(mimeType)) {
    return noStoreJson(
      { error: "Unsupported file type. Upload JPG, PNG, WebP, GIF, or PDF." },
      400
    );
  }
  if (!Number.isFinite(size) || size <= 0 || size > MAX_DRIVE_UPLOAD_BYTES) {
    return noStoreJson({ error: "File size must be between 1 byte and 25 MB." }, 400);
  }

  const folderSegments = normalizeDriveFolderPath(rawFolderPath);
  if (!folderSegments) {
    return noStoreJson({ error: "Invalid Drive folder path." }, 400);
  }

  try {
    const folderId = await ensureDriveFolderPath(folderSegments);
    const uploadUrl = await createDriveResumableSession({
      fileName,
      mimeType,
      size: Math.trunc(size),
      folderId,
      origin: req.headers.get("origin"),
    });

    return noStoreJson({ uploadUrl, folderId });
  } catch (err) {
    return noStoreJson(
      { error: err instanceof Error ? err.message : "Could not initiate Drive upload." },
      502
    );
  }
}
