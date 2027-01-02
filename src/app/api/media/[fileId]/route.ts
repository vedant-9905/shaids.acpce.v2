import { NextResponse } from "next/server";
import {
  ALLOWED_DRIVE_MIME_TYPES,
  getDriveAccessToken,
  isGoogleDriveConfigured,
  isValidDriveFileId,
} from "@/lib/google-drive";

export const runtime = "nodejs";

/**
 * Edge-cached public proxy for Google Drive assets (`/api/media/<fileId>`).
 * Every Drive fileId is immutable, so Vercel Edge CDN caches it for 1 year after
 * the first fetch — zero Supabase Storage egress and zero Drive rate-limit bottlenecks.
 */
export async function GET(
  _req: Request,
  context: { params: Promise<{ fileId: string }> }
) {
  const { fileId } = await context.params;
  if (!isValidDriveFileId(fileId)) {
    return NextResponse.json({ error: "Invalid media ID." }, { status: 400 });
  }

  let upstream: Response;

  if (isGoogleDriveConfigured()) {
    try {
      const token = await getDriveAccessToken();
      upstream = await fetch(
        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media&supportsAllDrives=true`,
        {
          headers: { Authorization: `Bearer ${token}` },
          next: { revalidate: 86400 },
        }
      );
    } catch {
      return NextResponse.json({ error: "Media storage temporarily unavailable." }, { status: 502 });
    }
  } else {
    // Public-link fallback when OAuth2 credentials are not set
    upstream = await fetch(
      `https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}`,
      {
        redirect: "follow",
        next: { revalidate: 86400 },
      }
    );
  }

  if (!upstream.ok) {
    return NextResponse.json(
      { error: upstream.status === 404 ? "Media not found." : "Upstream media fetch failed." },
      { status: upstream.status === 404 ? 404 : 502 }
    );
  }

  const rawContentType = (upstream.headers.get("content-type") || "").split(";")[0]?.trim().toLowerCase();
  if (!ALLOWED_DRIVE_MIME_TYPES.has(rawContentType)) {
    return NextResponse.json({ error: "Unsupported media content type." }, { status: 415 });
  }

  return new NextResponse(upstream.body, {
    status: 200,
    headers: {
      "Content-Type": rawContentType,
      "Cache-Control": "public, max-age=86400, s-maxage=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": rawContentType === "application/pdf" ? "inline" : "inline",
    },
  });
}
