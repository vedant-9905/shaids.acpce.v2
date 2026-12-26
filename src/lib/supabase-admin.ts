import "server-only";

import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type AdminRole = "superadmin" | "admin";

export interface VerifiedAdminCaller {
  ok: true;
  user: {
    id: string;
    email: string;
  };
  role: AdminRole;
  displayName: string | null;
}

export interface FailedAdminCaller {
  ok: false;
  status: number;
  error: string;
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

export const isServiceRoleConfigured = Boolean(
  supabaseUrl &&
    serviceRoleKey &&
    supabaseUrl !== "https://your-project-ref.supabase.co"
);

let cachedAdminClient: SupabaseClient | null = null;

/**
 * Returns a server-only Supabase client authenticated with SUPABASE_SERVICE_ROLE_KEY.
 */
export function getSupabaseAdmin(): SupabaseClient | null {
  if (!isServiceRoleConfigured) return null;
  if (!cachedAdminClient) {
    cachedAdminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }
  return cachedAdminClient;
}

/**
 * Extracts a Bearer JWT from the Authorization header.
 */
export function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.get("authorization") || "";
  if (!authHeader.toLowerCase().startsWith("bearer ")) return null;
  const token = authHeader.slice(7).trim();
  return token || null;
}

function readJwtAal(jwt: string): string | null {
  try {
    const parts = jwt.split(".");
    if (parts.length !== 3) return null;
    const decoded = Buffer.from(parts[1], "base64url").toString("utf8");
    const payload = JSON.parse(decoded) as { aal?: unknown };
    return typeof payload.aal === "string" ? payload.aal : null;
  } catch {
    return null;
  }
}

export function generateInviteToken(): string {
  return crypto.randomBytes(32).toString("base64url");
}

export function hashInviteToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export function noStoreJson<T>(
  data: T,
  status = 200,
  extraHeaders?: Record<string, string>
): NextResponse<T> {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate, private",
      ...extraHeaders,
    },
  });
}

/**
 * Verifies Origin header matches the request host when present (CSRF defense-in-depth).
 */
export function isSameOriginRequest(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const requestHost = (req.headers.get("x-forwarded-host") || req.headers.get("host") || "")
      .split(",")[0]
      ?.trim()
      .toLowerCase();
    if (!requestHost) return false;
    return originHost === requestHost;
  } catch {
    return false;
  }
}

/**
 * Parses JSON request bodies strictly within a byte cap (default 8 KB).
 */
export async function parseBoundedJson(
  req: Request,
  maxBytes = 8192
): Promise<
  | { ok: true; data: Record<string, unknown> }
  | { ok: false; status: number; error: string }
> {
  const contentLength = Number(req.headers.get("content-length") || "0");
  if (contentLength > maxBytes) {
    return { ok: false, status: 413, error: "Request payload is too large." };
  }
  try {
    const text = await req.text();
    if (!text || Buffer.byteLength(text, "utf8") > maxBytes) {
      return {
        ok: false,
        status: text ? 413 : 400,
        error: text ? "Request payload is too large." : "Empty request body.",
      };
    }
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ok: false, status: 400, error: "Invalid JSON request payload." };
    }
    return { ok: true, data: parsed as Record<string, unknown> };
  } catch {
    return { ok: false, status: 400, error: "Invalid JSON request body." };
  }
}

/**
 * Verifies the caller's Supabase JWT, enforces AAL2 when TOTP MFA is verified,
 * and confirms membership in `public.admin_roles`.
 */
export async function verifyAdminCaller(
  req: Request
): Promise<VerifiedAdminCaller | FailedAdminCaller> {
  const adminClient = getSupabaseAdmin();
  if (!adminClient) {
    return {
      ok: false,
      status: 503,
      error: "Server admin credentials are not configured.",
    };
  }

  const jwt = extractBearerToken(req);
  if (!jwt) {
    return { ok: false, status: 401, error: "Missing Authorization Bearer token." };
  }

  const { data: userData, error: authError } = await adminClient.auth.getUser(jwt);
  if (authError || !userData.user) {
    return { ok: false, status: 401, error: "Invalid or expired session token." };
  }

  const hasVerifiedMfa = Boolean(userData.user.factors?.some((f) => f.status === "verified"));
  if (hasVerifiedMfa && readJwtAal(jwt) !== "aal2") {
    return { ok: false, status: 403, error: "Two-factor verification required." };
  }

  const { data: roleRow, error: roleError } = await adminClient
    .from("admin_roles")
    .select("role, display_name, email")
    .eq("user_id", userData.user.id)
    .maybeSingle();

  if (roleError) {
    return { ok: false, status: 500, error: "Failed to verify admin role." };
  }

  if (!roleRow || (roleRow.role !== "superadmin" && roleRow.role !== "admin")) {
    return {
      ok: false,
      status: 403,
      error: "Account is not authorized in public.admin_roles.",
    };
  }

  return {
    ok: true,
    user: {
      id: userData.user.id,
      email: userData.user.email || roleRow.email || "",
    },
    role: roleRow.role,
    displayName: roleRow.display_name ?? null,
  };
}

/**
 * Verifies caller is an authenticated `superadmin`.
 */
export async function requireSuperadminCaller(
  req: Request
): Promise<VerifiedAdminCaller | FailedAdminCaller> {
  const verified = await verifyAdminCaller(req);
  if (!verified.ok) return verified;
  if (verified.role !== "superadmin") {
    return {
      ok: false,
      status: 403,
      error: "Superadmin privileges are required for this action.",
    };
  }
  return verified;
}

export interface AuditLogInput {
  actorId: string;
  actorEmail: string;
  actorName?: string | null;
  action: "INSERT" | "UPDATE" | "DELETE" | "REORDER" | "USER_ADMIN";
  tableName: string;
  recordId?: string | null;
  summary: string;
  diff?: Record<string, unknown> | null;
}

/**
 * Best-effort append to `public.audit_logs` via service role.
 */
export async function appendAuditLog(entry: AuditLogInput): Promise<void> {
  const adminClient = getSupabaseAdmin();
  if (!adminClient) return;

  const { error } = await adminClient.from("audit_logs").insert({
    actor_id: entry.actorId,
    actor_email: entry.actorEmail,
    actor_name: entry.actorName ?? null,
    action: entry.action,
    table_name: entry.tableName,
    record_id: entry.recordId ?? null,
    summary: entry.summary,
    diff: entry.diff ?? null,
  });

  if (error) {
    console.warn("Audit log insert warning:", error.message);
  }
}

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

/**
 * Lightweight sliding-window rate limiter per client key for server routes.
 */
export function checkRateLimit(
  key: string,
  limit = 60,
  windowMs = 60_000
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  if (rateBuckets.size > 500) {
    for (const [k, v] of rateBuckets.entries()) {
      if (v.resetAt <= now) rateBuckets.delete(k);
    }
  }
  const existing = rateBuckets.get(key);
  if (!existing || now > existing.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return req.headers.get("x-real-ip") || "unknown";
}

/**
 * Distributed sliding-window counter backed by Upstash Redis REST API when
 * UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are configured.
 * Falls back cleanly to the in-memory limiter in single-instance / local environments.
 */
export async function checkDistributedRateLimit(
  key: string,
  limit = 60,
  windowMs = 60_000
): Promise<{ allowed: boolean; retryAfterSec: number }> {
  const restUrl = process.env.UPSTASH_REDIS_REST_URL?.replace(/\/+$/, "") || "";
  const restToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim() || "";

  if (!restUrl || !restToken) {
    return checkRateLimit(key, limit, windowMs);
  }

  try {
    const namespacedKey = `shaids:rl:${key}`;
    const res = await fetch(`${restUrl}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${restToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", namespacedKey],
        ["PTTL", namespacedKey],
      ]),
      cache: "no-store",
    });

    if (!res.ok) {
      return checkRateLimit(key, limit, windowMs);
    }

    const results = (await res.json()) as Array<{ result?: number }>;
    const count = Number(results?.[0]?.result ?? 1);
    let pttl = Number(results?.[1]?.result ?? -1);

    if (count === 1 || pttl < 0) {
      void fetch(`${restUrl}/pexpire/${encodeURIComponent(namespacedKey)}/${Math.trunc(windowMs)}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${restToken}` },
        cache: "no-store",
      }).catch(() => {});
      pttl = windowMs;
    }

    if (count > limit) {
      return {
        allowed: false,
        retryAfterSec: Math.max(1, Math.ceil(pttl / 1000)),
      };
    }

    return { allowed: true, retryAfterSec: 0 };
  } catch {
    return checkRateLimit(key, limit, windowMs);
  }
}
