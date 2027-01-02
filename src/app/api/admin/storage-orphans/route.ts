import { parseHeroCarousel } from "@/lib/content-types";
import {
  appendAuditLog,
  checkDistributedRateLimit,
  getClientIp,
  getSupabaseAdmin,
  isSameOriginRequest,
  noStoreJson,
  parseBoundedJson,
  requireSuperadminCaller,
} from "@/lib/supabase-admin";

const BUCKET_NAME = "shaids-assets";
const PUBLIC_PREFIX = `/storage/v1/object/public/${BUCKET_NAME}/`;
const ORPHAN_MIN_AGE_MS = 24 * 60 * 60 * 1000;

interface OrphanFile {
  path: string;
  createdAt: string | null;
  size: number | null;
}

function extractBucketKey(url: unknown): string | null {
  if (typeof url !== "string" || !url) return null;
  const idx = url.indexOf(PUBLIC_PREFIX);
  if (idx === -1) return null;
  const raw = url.slice(idx + PUBLIC_PREFIX.length).split("?")[0];
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function collectKeysFromValue(val: unknown, target: Set<string>): void {
  if (typeof val === "string") {
    const key = extractBucketKey(val);
    if (key) target.add(key);
  } else if (Array.isArray(val)) {
    for (const item of val) {
      collectKeysFromValue(item, target);
    }
  }
}

async function collectReferencedStorageKeys(): Promise<Set<string>> {
  const adminClient = getSupabaseAdmin()!;
  const keys = new Set<string>();

  const queries = [
    adminClient.from("events").select("image_url, brochure_url, gallery_images"),
    adminClient.from("team").select("image_url"),
    adminClient.from("staff").select("image_url"),
    adminClient.from("resources").select("link"),
    adminClient.from("projects").select("image, gallery"),
    adminClient.from("highlights").select("image, gallery"),
    adminClient.from("fest_sub_events").select("image, event_gallery"),
    adminClient.from("fest_galleries").select("gallery"),
    adminClient.from("home_config").select("image_events, image_team, image_resources, image_staff, about_text"),
  ];

  const results = await Promise.all(queries);
  for (const res of results) {
    if (res.error || !res.data) {
      throw new Error(
        res.error?.message || "Failed to load referenced storage URLs from database."
      );
    }
    for (const row of res.data as Array<Record<string, unknown>>) {
      for (const [col, value] of Object.entries(row)) {
        if (col === "about_text" && typeof value === "string") {
          for (const slide of parseHeroCarousel(value)) {
            collectKeysFromValue(slide.image_url, keys);
          }
        } else {
          collectKeysFromValue(value, keys);
        }
      }
    }
  }

  return keys;
}

async function listFolderObjects(folder: "uploads" | "brochures"): Promise<OrphanFile[]> {
  const adminClient = getSupabaseAdmin()!;
  const items: OrphanFile[] = [];
  let offset = 0;
  const limit = 100;

  while (true) {
    const { data, error } = await adminClient.storage.from(BUCKET_NAME).list(folder, {
      limit,
      offset,
      sortBy: { column: "created_at", order: "asc" },
    });
    if (error || !data || data.length === 0) break;

    for (const entry of data) {
      if (!entry.name || entry.name === ".emptyFolderPlaceholder") continue;
      items.push({
        path: `${folder}/${entry.name}`,
        createdAt: entry.created_at ?? null,
        size:
          entry.metadata && typeof entry.metadata.size === "number"
            ? entry.metadata.size
            : null,
      });
    }

    if (data.length < limit) break;
    offset += limit;
  }

  return items;
}

async function findOrphanFiles(): Promise<{
  orphans: OrphanFile[];
  totalScanned: number;
  referencedCount: number;
}> {
  const [referencedKeys, uploads, brochures] = await Promise.all([
    collectReferencedStorageKeys(),
    listFolderObjects("uploads"),
    listFolderObjects("brochures"),
  ]);

  const allObjects = [...uploads, ...brochures];
  const cutoff = Date.now() - ORPHAN_MIN_AGE_MS;

  const orphans = allObjects.filter((obj) => {
    if (referencedKeys.has(obj.path)) return false;
    if (!obj.createdAt) return false;
    const createdMs = Date.parse(obj.createdAt);
    return Number.isFinite(createdMs) && createdMs < cutoff;
  });

  return {
    orphans,
    totalScanned: allObjects.length,
    referencedCount: referencedKeys.size,
  };
}

export async function GET(req: Request) {
  const rate = await checkDistributedRateLimit(`orphans-get:${getClientIp(req)}`, 30, 60_000);
  if (!rate.allowed) {
    return noStoreJson({ error: "Too many requests." }, 429, {
      "Retry-After": String(rate.retryAfterSec),
    });
  }
  const auth = await requireSuperadminCaller(req);
  if (!auth.ok) {
    return noStoreJson({ error: auth.error }, auth.status);
  }

  try {
    const scan = await findOrphanFiles();
    return noStoreJson(scan);
  } catch (err) {
    return noStoreJson(
      { error: err instanceof Error ? err.message : "Failed to scan storage orphans." },
      500
    );
  }
}

export async function DELETE(req: Request) {
  if (!isSameOriginRequest(req)) {
    return noStoreJson({ error: "Cross-origin request denied." }, 403);
  }

  const auth = await requireSuperadminCaller(req);
  if (!auth.ok) {
    return noStoreJson({ error: auth.error }, auth.status);
  }

  const parsed = await parseBoundedJson(req, 16384);
  if (!parsed.ok) {
    return noStoreJson({ error: parsed.error }, parsed.status);
  }
  const body = parsed.data;

  const requested = Array.isArray(body.paths)
    ? body.paths.filter(
        (p): p is string =>
          typeof p === "string" &&
          (p.startsWith("uploads/") || p.startsWith("brochures/")) &&
          !p.includes("..")
      )
    : [];

  if (requested.length === 0) {
    return noStoreJson({ error: "No valid orphan paths supplied." }, 400);
  }

  let orphans: OrphanFile[];
  try {
    const scan = await findOrphanFiles();
    orphans = scan.orphans;
  } catch (err) {
    return noStoreJson(
      { error: err instanceof Error ? err.message : "Failed to verify storage references." },
      500
    );
  }
  const allowedOrphanSet = new Set(orphans.map((o) => o.path));
  const safeToRemove = Array.from(new Set(requested)).filter((p) => allowedOrphanSet.has(p));

  if (safeToRemove.length === 0) {
    return noStoreJson(
      { error: "Requested paths are referenced or newer than 24 hours." },
      400
    );
  }

  const adminClient = getSupabaseAdmin()!;
  const { error } = await adminClient.storage.from(BUCKET_NAME).remove(safeToRemove);
  if (error) {
    return noStoreJson({ error: error.message }, 500);
  }

  await appendAuditLog({
    actorId: auth.user.id,
    actorEmail: auth.user.email,
    actorName: auth.displayName,
    action: "USER_ADMIN",
    tableName: "storage.objects",
    summary: `Cleaned ${safeToRemove.length} orphaned asset(s) from ${BUCKET_NAME}`,
    diff: { paths: safeToRemove },
  });

  return noStoreJson({ removed: safeToRemove });
}
