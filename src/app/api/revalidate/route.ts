import crypto from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp, verifyAdminCaller } from "@/lib/supabase-admin";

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
  const rate = checkRateLimit(`revalidate:${getClientIp(req)}`, 90, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many revalidation requests." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  const secretAuthorized = matchesRevalidateSecret(req.headers.get("x-revalidate-secret"));
  if (!secretAuthorized) {
    const adminCheck = await verifyAdminCaller(req);
    if (!adminCheck.ok) {
      return NextResponse.json({ error: adminCheck.error }, { status: adminCheck.status });
    }
  }

  let body: { tags?: unknown; paths?: unknown };
  try {
    body = (await req.json()) as { tags?: unknown; paths?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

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

  return NextResponse.json({
    revalidated: true,
    tags: tagsToRevalidate,
    paths: rawPaths,
    timestamp: new Date().toISOString(),
  });
}
