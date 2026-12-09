import "server-only";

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

/**
 * Verifies the caller's Supabase JWT and confirms membership in `public.admin_roles`.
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
