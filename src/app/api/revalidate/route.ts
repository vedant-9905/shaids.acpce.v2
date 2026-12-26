import crypto from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import {
  checkDistributedRateLimit,
  getClientIp,
  isSameOriginRequest,
  noStoreJson,
  parseBoundedJson,
  verifyAdminCaller,
} from "@/lib/supabase-admin";

const ALLOWED_TAGS = new Set([
  "content:all",
  "content:events",
  "content:team",
  "content:staff",
  "content:resources",
  "content:achievements",
  "content:fests",
  "content:home_config",
]);

function matchesRevalidateSecret(headerSecret: string | null): boolean {
  const expected = process.env.REVALIDATE_SECRET || "";
  if (!expected || !headerSecret) return false;
  const a = Buffer.from(headerSecret);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Authenticated cache-tag invalidation endpoint for Next.js tagged server cache.
 */
export async function POST(req: Request) {
  const rate = await checkDistributedRateLimit(`revalidate:${getClientIp(req)}`, 90, 60_000);
  if (!rate.allowed) {
    return noStoreJson({ error: "Too many revalidation requests." }, 429, {
      "Retry-After": String(rate.retryAfterSec),
    });
  }

  const secretAuthorized = matchesRevalidateSecret(req.headers.get("x-revalidate-secret"));
  if (!secretAuthorized) {
    if (!isSameOriginRequest(req)) {
      return noStoreJson({ error: "Cross-origin request denied." }, 403);
    }
    const adminCheck = await verifyAdminCaller(req);
    if (!adminCheck.ok) {
      return noStoreJson({ error: adminCheck.error }, adminCheck.status);
    }
  }

  const parsed = await parseBoundedJson(req, 8192);
  if (!parsed.ok) {
    return noStoreJson({ error: parsed.error }, parsed.status);
  }

  const body = parsed.data;
  const rawTags = Array.isArray(body.tags)
    ? body.tags.filter((t): t is string => typeof t === "string" && ALLOWED_TAGS.has(t))
    : [];
  const tagsToRevalidate = rawTags.length > 0 ? Array.from(new Set(rawTags)) : ["content:all"];

  for (const tag of tagsToRevalidate) {
    revalidateTag(tag, { expire: 0 });
  }

  const rawPaths = Array.isArray(body.paths)
    ? body.paths.filter(
        (p): p is string =>
          typeof p === "string" && p.startsWith("/") && !p.startsWith("//") && p.length <= 200
      )
    : [];
  for (const path of Array.from(new Set(rawPaths))) {
    revalidatePath(path);
  }

  return noStoreJson({
    revalidated: true,
    tags: tagsToRevalidate,
    paths: rawPaths,
    timestamp: new Date().toISOString(),
  });
}
