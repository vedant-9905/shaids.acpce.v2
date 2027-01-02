import {
  extractDriveFolderId,
  isGoogleDriveConfigured,
  listDriveImagesInFolder,
} from "@/lib/google-drive";
import {
  appendAuditLog,
  checkDistributedRateLimit,
  getClientIp,
  isSameOriginRequest,
  noStoreJson,
  parseBoundedJson,
  verifyAdminCaller,
} from "@/lib/supabase-admin";

export const runtime = "nodejs";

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
    `drive-sync:${verified.user.id}:${getClientIp(req)}`,
    20,
    60_000
  );
  if (!rate.allowed) {
    return noStoreJson(
      { error: "Too many sync requests. Please wait a moment." },
      429,
      { "Retry-After": String(rate.retryAfterSec) }
    );
  }

  const parsed = await parseBoundedJson(req, 4096);
  if (!parsed.ok) {
    return noStoreJson({ error: parsed.error }, parsed.status);
  }

  const rawInput =
    typeof parsed.data.folderUrlOrId === "string" ? parsed.data.folderUrlOrId : "";
  const folderId = extractDriveFolderId(rawInput);
  if (!folderId) {
    return noStoreJson(
      { error: "Provide a valid Google Drive folder URL or folder ID." },
      400
    );
  }

  try {
    const files = await listDriveImagesInFolder(folderId);
    const images = files.map((f) => `/api/media/${f.id}`);

    await appendAuditLog({
      actorId: verified.user.id,
      actorEmail: verified.user.email,
      actorName: verified.displayName,
      action: "UPDATE",
      tableName: "google_drive",
      recordId: folderId,
      summary: `Synced ${images.length} image(s) from Google Drive folder ${folderId}`,
    });

    return noStoreJson({ folderId, count: images.length, images, files });
  } catch (err) {
    return noStoreJson(
      { error: err instanceof Error ? err.message : "Failed to list Drive folder images." },
      502
    );
  }
}
