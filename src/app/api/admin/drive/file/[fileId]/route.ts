import {
  isGoogleDriveConfigured,
  isValidDriveFileId,
  trashDriveFile,
} from "@/lib/google-drive";
import {
  appendAuditLog,
  checkDistributedRateLimit,
  getClientIp,
  isSameOriginRequest,
  noStoreJson,
  verifyAdminCaller,
} from "@/lib/supabase-admin";

export const runtime = "nodejs";

export async function DELETE(
  req: Request,
  context: { params: Promise<{ fileId: string }> }
) {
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

  const { fileId } = await context.params;
  if (!isValidDriveFileId(fileId)) {
    return noStoreJson({ error: "Invalid Drive file ID." }, 400);
  }

  const rate = await checkDistributedRateLimit(
    `drive-delete:${verified.user.id}:${getClientIp(req)}`,
    30,
    60_000
  );
  if (!rate.allowed) {
    return noStoreJson(
      { error: "Too many delete requests." },
      429,
      { "Retry-After": String(rate.retryAfterSec) }
    );
  }

  try {
    await trashDriveFile(fileId);
    await appendAuditLog({
      actorId: verified.user.id,
      actorEmail: verified.user.email,
      actorName: verified.displayName,
      action: "DELETE",
      tableName: "google_drive",
      recordId: fileId,
      summary: `Moved Google Drive file ${fileId} to Trash`,
    });
    return noStoreJson({ ok: true, fileId });
  } catch (err) {
    return noStoreJson(
      { error: err instanceof Error ? err.message : "Failed to delete Drive file." },
      502
    );
  }
}
