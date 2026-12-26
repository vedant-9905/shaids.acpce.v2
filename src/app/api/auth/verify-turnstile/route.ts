import {
  checkDistributedRateLimit,
  getClientIp,
  isSameOriginRequest,
  noStoreJson,
  parseBoundedJson,
} from "@/lib/supabase-admin";
import { verifyTurnstileToken } from "@/lib/turnstile";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return noStoreJson({ ok: false, error: "Cross-origin request denied." }, 403);
  }

  const ip = getClientIp(req);
  const rate = await checkDistributedRateLimit(`turnstile:${ip}`, 30, 5 * 60_000);
  if (!rate.allowed) {
    return noStoreJson({ ok: false, error: "Too many verification attempts." }, 429, {
      "Retry-After": String(rate.retryAfterSec),
    });
  }

  const parsed = await parseBoundedJson(req, 8192);
  if (!parsed.ok) {
    return noStoreJson({ ok: false, error: parsed.error }, parsed.status);
  }

  const token = typeof parsed.data.token === "string" ? parsed.data.token : "";
  const result = await verifyTurnstileToken(token, ip);
  if (!result.ok) {
    return noStoreJson({ ok: false, error: result.error || "Verification failed." }, 400);
  }

  return noStoreJson({ ok: true, skipped: Boolean(result.skipped) });
}
