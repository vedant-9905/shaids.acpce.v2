import "server-only";

export const ALLOWED_DRIVE_ROOTS = new Set([
  "01-home",
  "02-about",
  "03-people",
  "04-events",
  "05-fests",
  "06-achievements",
  "07-resources",
]);

export const ALLOWED_DRIVE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
]);

const DRIVE_FILE_ID_REGEX = /^[a-zA-Z0-9_-]{10,80}$/;
const FOLDER_SEGMENT_REGEX = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}$/;

let cachedToken: { value: string; expiresAt: number } | null = null;
const folderIdCache = new Map<string, string>();

function getDriveConfig() {
  const clientId = (process.env.GOOGLE_DRIVE_CLIENT_ID || "").trim();
  const clientSecret = (process.env.GOOGLE_DRIVE_CLIENT_SECRET || "").trim();
  const refreshToken = (process.env.GOOGLE_DRIVE_REFRESH_TOKEN || "").trim();
  const rootFolderId = (process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID || "").trim();
  return { clientId, clientSecret, refreshToken, rootFolderId };
}

export function isGoogleDriveConfigured(): boolean {
  const { clientId, clientSecret, refreshToken, rootFolderId } = getDriveConfig();
  return Boolean(clientId && clientSecret && refreshToken && rootFolderId);
}

export function isValidDriveFileId(id: string): boolean {
  return DRIVE_FILE_ID_REGEX.test((id || "").trim());
}

/**
 * Accepts either a raw Google Drive folder ID or a full Drive folder URL
 * (e.g. `https://drive.google.com/drive/folders/<ID>?usp=sharing`).
 */
export function extractDriveFolderId(input: string): string | null {
  const trimmed = (input || "").trim();
  if (!trimmed) return null;
  if (DRIVE_FILE_ID_REGEX.test(trimmed)) return trimmed;

  const urlMatch = trimmed.match(/\/folders\/([a-zA-Z0-9_-]{10,80})/);
  if (urlMatch?.[1]) return urlMatch[1];

  const paramMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{10,80})/);
  if (paramMatch?.[1]) return paramMatch[1];

  return null;
}

/**
 * Validates and normalizes a slash-delimited subfolder path against the allowed
 * root directory tree (`01-home` .. `07-resources`).
 */
export function normalizeDriveFolderPath(rawPath: string): string[] | null {
  const segments = (rawPath || "")
    .split("/")
    .map((s) => s.trim())
    .filter(Boolean);

  if (segments.length === 0 || segments.length > 5) return null;
  if (!ALLOWED_DRIVE_ROOTS.has(segments[0])) return null;

  for (const seg of segments) {
    if (seg === "." || seg === ".." || !FOLDER_SEGMENT_REGEX.test(seg)) {
      return null;
    }
  }
  return segments;
}

function escapeDriveQueryValue(val: string): string {
  return val.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

export async function getDriveAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.value;
  }

  const { clientId, clientSecret, refreshToken } = getDriveConfig();
  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error("Google Drive OAuth2 environment variables are not configured.");
  }

  const body = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    refresh_token: refreshToken,
    grant_type: "refresh_token",
  });

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
    cache: "no-store",
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Google OAuth2 token exchange failed (${res.status}): ${errText.slice(0, 180)}`);
  }

  const data = (await res.json()) as { access_token?: string; expires_in?: number };
  if (!data.access_token) {
    throw new Error("Google OAuth2 response did not include an access token.");
  }

  const ttlMs = Math.max(60, (data.expires_in ?? 3600) - 60) * 1000;
  cachedToken = { value: data.access_token, expiresAt: Date.now() + ttlMs };
  return data.access_token;
}

async function findChildFolder(
  token: string,
  parentId: string,
  folderName: string
): Promise<string | null> {
  const q = [
    `'${escapeDriveQueryValue(parentId)}' in parents`,
    `name = '${escapeDriveQueryValue(folderName)}'`,
    `mimeType = 'application/vnd.google-apps.folder'`,
    `trashed = false`,
  ].join(" and ");

  const url =
    `https://www.googleapis.com/drive/v3/files?` +
    new URLSearchParams({
      q,
      fields: "files(id,name)",
      pageSize: "1",
      supportsAllDrives: "true",
      includeItemsFromAllDrives: "true",
    }).toString();

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Drive folder lookup failed (${res.status}).`);
  }

  const data = (await res.json()) as { files?: Array<{ id?: string }> };
  return data.files?.[0]?.id || null;
}

async function createChildFolder(
  token: string,
  parentId: string,
  folderName: string
): Promise<string> {
  const res = await fetch(
    "https://www.googleapis.com/drive/v3/files?supportsAllDrives=true&fields=id",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: folderName,
        mimeType: "application/vnd.google-apps.folder",
        parents: [parentId],
      }),
      cache: "no-store",
    }
  );
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Drive folder creation failed (${res.status}): ${errText.slice(0, 180)}`);
  }

  const data = (await res.json()) as { id?: string };
  if (!data.id) {
    throw new Error("Drive API did not return created folder ID.");
  }
  return data.id;
}

export async function ensureDriveFolderPath(segments: string[]): Promise<string> {
  const { rootFolderId } = getDriveConfig();
  if (!rootFolderId) {
    throw new Error("GOOGLE_DRIVE_ROOT_FOLDER_ID is not configured.");
  }

  const token = await getDriveAccessToken();
  let currentParent = rootFolderId;
  let cacheKey = rootFolderId;

  for (const segment of segments) {
    cacheKey = `${cacheKey}/${segment}`;
    const cached = folderIdCache.get(cacheKey);
    if (cached) {
      currentParent = cached;
      continue;
    }

    const existing = await findChildFolder(token, currentParent, segment);
    const nextId = existing ?? (await createChildFolder(token, currentParent, segment));
    folderIdCache.set(cacheKey, nextId);
    currentParent = nextId;
  }

  return currentParent;
}

export async function createDriveResumableSession(params: {
  fileName: string;
  mimeType: string;
  size: number;
  folderId: string;
  origin?: string | null;
}): Promise<string> {
  const token = await getDriveAccessToken();
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json; charset=UTF-8",
    "X-Upload-Content-Type": params.mimeType,
    "X-Upload-Content-Length": String(params.size),
  };
  if (params.origin) {
    headers["Origin"] = params.origin;
  }

  const res = await fetch(
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true&fields=id,name,mimeType",
    {
      method: "POST",
      headers,
      body: JSON.stringify({
        name: params.fileName,
        parents: [params.folderId],
        mimeType: params.mimeType,
      }),
      cache: "no-store",
    }
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Drive upload session init failed (${res.status}): ${errText.slice(0, 180)}`);
  }

  const location = res.headers.get("location");
  if (!location) {
    throw new Error("Drive API did not return a resumable upload URL.");
  }
  return location;
}

export async function listDriveImagesInFolder(folderId: string): Promise<
  Array<{ id: string; name: string; mimeType: string }>
> {
  const token = await getDriveAccessToken();
  const results: Array<{ id: string; name: string; mimeType: string }> = [];
  let pageToken = "";

  do {
    const q = [
      `'${escapeDriveQueryValue(folderId)}' in parents`,
      `mimeType contains 'image/'`,
      `mimeType != 'image/svg+xml'`,
      `trashed = false`,
    ].join(" and ");

    const params = new URLSearchParams({
      q,
      orderBy: "name",
      pageSize: "100",
      fields: "nextPageToken,files(id,name,mimeType)",
      supportsAllDrives: "true",
      includeItemsFromAllDrives: "true",
    });
    if (pageToken) params.set("pageToken", pageToken);

    const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) {
      throw new Error(`Drive folder listing failed (${res.status}).`);
    }

    const data = (await res.json()) as {
      nextPageToken?: string;
      files?: Array<{ id?: string; name?: string; mimeType?: string }>;
    };
    for (const f of data.files || []) {
      if (f.id && f.mimeType && ALLOWED_DRIVE_MIME_TYPES.has(f.mimeType)) {
        results.push({ id: f.id, name: f.name || f.id, mimeType: f.mimeType });
      }
    }
    pageToken = data.nextPageToken || "";
  } while (pageToken && results.length < 300);

  return results;
}

export async function trashDriveFile(fileId: string): Promise<void> {
  const token = await getDriveAccessToken();
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?supportsAllDrives=true`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ trashed: true }),
      cache: "no-store",
    }
  );
  if (!res.ok && res.status !== 404) {
    throw new Error(`Drive trash failed (${res.status}).`);
  }
}
