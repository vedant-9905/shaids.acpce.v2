import { sendAdminInviteEmail } from "@/lib/mailer";
import { SITE_URL } from "@/lib/seo";
import { isValidUUID } from "@/lib/supabase";
import {
  appendAuditLog,
  checkDistributedRateLimit,
  generateInviteToken,
  getClientIp,
  getSupabaseAdmin,
  hashInviteToken,
  isSameOriginRequest,
  isServiceRoleConfigured,
  noStoreJson,
  parseBoundedJson,
  requireSuperadminCaller,
  type AdminRole,
} from "@/lib/supabase-admin";
import { isValidEmail } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isMissingInviteTableError(msg?: string): boolean {
  if (!msg) return false;
  return (
    msg.includes("admin_invites") &&
    (msg.includes("does not exist") || msg.includes("schema cache"))
  );
}

export async function GET(request: Request) {
  const rate = await checkDistributedRateLimit(`invites-list:${getClientIp(request)}`, 60, 60_000);
  if (!rate.allowed) {
    return noStoreJson({ error: "Too many requests." }, 429, {
      "Retry-After": String(rate.retryAfterSec),
    });
  }

  const auth = await requireSuperadminCaller(request);
  if (!auth.ok) {
    return noStoreJson({ error: auth.error }, auth.status);
  }

  if (!isServiceRoleConfigured) {
    return noStoreJson({ configured: false, tableReady: false, invites: [] });
  }

  const adminClient = getSupabaseAdmin()!;
  const { data, error } = await adminClient
    .from("admin_invites")
    .select("id, invited_email, invited_name, role, expires_at, used_at, created_at, created_by_email")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    if (isMissingInviteTableError(error.message)) {
      return noStoreJson({ configured: true, tableReady: false, invites: [] });
    }
    return noStoreJson({ error: "Unable to load invites." }, 500);
  }

  return noStoreJson({
    configured: true,
    tableReady: true,
    invites: data ?? [],
  });
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return noStoreJson({ error: "Cross-origin request denied." }, 403);
  }

  const auth = await requireSuperadminCaller(request);
  if (!auth.ok) {
    return noStoreJson({ error: auth.error }, auth.status);
  }

  const ip = getClientIp(request);
  const rate = await checkDistributedRateLimit(`create-invite:${auth.user.id}:${ip}`, 25, 10 * 60 * 1000);
  if (!rate.allowed) {
    return noStoreJson({ error: "Too many invite requests. Try again shortly." }, 429, {
      "Retry-After": String(rate.retryAfterSec),
    });
  }

  const parsed = await parseBoundedJson(request);
  if (!parsed.ok) {
    return noStoreJson({ error: parsed.error }, parsed.status);
  }

  const payload = parsed.data;
  const rawEmail = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
  const rawName = typeof payload.displayName === "string" ? payload.displayName.trim() : "";
  const rawHours = typeof payload.expiresInHours === "number" ? payload.expiresInHours : 24;
  const role: AdminRole = payload.role === "superadmin" ? "superadmin" : "admin";

  if (!isValidEmail(rawEmail)) {
    return noStoreJson({ error: "Please enter a valid target email address." }, 400);
  }
  if (rawName.length > 80) {
    return noStoreJson({ error: "Name must be 80 characters or fewer." }, 400);
  }

  const expiresInHours = Math.min(168, Math.max(1, Math.round(rawHours)));
  const expiresAt = new Date(Date.now() + expiresInHours * 60 * 60 * 1000).toISOString();

  const rawToken = generateInviteToken();
  const tokenHash = hashInviteToken(rawToken);
  const adminClient = getSupabaseAdmin()!;

  // Reject inviting an email that already belongs to an existing account
  const { data: userList } = await adminClient.auth.admin.listUsers({ page: 1, perPage: 200 });
  const emailAlreadyExists = Boolean(
    userList?.users?.some((u) => (u.email || "").trim().toLowerCase() === rawEmail)
  );
  if (emailAlreadyExists) {
    return noStoreJson({ error: "An admin account with this email already exists." }, 409);
  }

  // Keep at most one active unconsumed invite per email
  await adminClient
    .from("admin_invites")
    .delete()
    .eq("invited_email", rawEmail)
    .is("used_at", null);

  const { data, error } = await adminClient
    .from("admin_invites")
    .insert({
      token_hash: tokenHash,
      invited_email: rawEmail,
      invited_name: rawName || null,
      role,
      created_by: auth.user.id,
      created_by_email: auth.user.email || null,
      expires_at: expiresAt,
    })
    .select("id, invited_email, invited_name, role, expires_at, created_at")
    .single();

  if (error || !data) {
    if (isMissingInviteTableError(error?.message)) {
      return noStoreJson(
        { error: "The public.admin_invites table is not created in Supabase yet." },
        503
      );
    }
    return noStoreJson({ error: "Failed to create invite link." }, 500);
  }

  const originHeader = request.headers.get("origin");
  const baseUrl =
    originHeader && /^https?:\/\//i.test(originHeader) ? originHeader.replace(/\/+$/, "") : SITE_URL;
  const inviteUrl = `${baseUrl}/admin/invite?token=${encodeURIComponent(rawToken)}`;

  const emailResult = await sendAdminInviteEmail({
    to: rawEmail,
    recipientName: rawName || null,
    inviteUrl,
    expiresInHours,
  });

  await appendAuditLog({
    actorId: auth.user.id,
    actorEmail: auth.user.email,
    actorName: auth.displayName,
    action: "USER_ADMIN",
    tableName: "admin_invites",
    recordId: data.id,
    summary: `Issued ${role} invite for ${rawEmail}`,
    diff: { email: rawEmail, role, expiresInHours, emailSent: emailResult.sent },
  });

  return noStoreJson(
    {
      invite: data,
      inviteUrl,
      emailSent: emailResult.sent,
      emailError: emailResult.error,
    },
    201
  );
}

export async function DELETE(request: Request) {
  if (!isSameOriginRequest(request)) {
    return noStoreJson({ error: "Cross-origin request denied." }, 403);
  }

  const auth = await requireSuperadminCaller(request);
  if (!auth.ok) {
    return noStoreJson({ error: auth.error }, auth.status);
  }

  const parsed = await parseBoundedJson(request, 2048);
  if (!parsed.ok) {
    return noStoreJson({ error: parsed.error }, parsed.status);
  }

  const id = parsed.data.id;
  if (typeof id !== "string" || !isValidUUID(id)) {
    return noStoreJson({ error: "Invalid invite ID." }, 400);
  }

  const adminClient = getSupabaseAdmin()!;
  const { error } = await adminClient.from("admin_invites").delete().eq("id", id);
  if (error) {
    return noStoreJson({ error: "Unable to revoke invite." }, 500);
  }

  await appendAuditLog({
    actorId: auth.user.id,
    actorEmail: auth.user.email,
    actorName: auth.displayName,
    action: "USER_ADMIN",
    tableName: "admin_invites",
    recordId: id,
    summary: `Revoked admin invite ${id}`,
  });

  return noStoreJson({ success: true });
}
