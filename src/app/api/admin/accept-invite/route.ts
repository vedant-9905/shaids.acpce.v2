import { NextRequest } from "next/server";
import {
  appendAuditLog,
  checkDistributedRateLimit,
  getClientIp,
  getSupabaseAdmin,
  hashInviteToken,
  isSameOriginRequest,
  isServiceRoleConfigured,
  noStoreJson,
  parseBoundedJson,
  type AdminRole,
} from "@/lib/supabase-admin";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { isValidEmail } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TOKEN_FORMAT_REGEX = /^[A-Za-z0-9_-]{32,128}$/;

const COMMON_WEAK_PASSWORDS = new Set([
  "123456789012",
  "password1234",
  "password12345",
  "password@1",
  "password@123",
  "admin1234567",
  "admin@123",
  "admin@1234",
  "qwertyuiop12",
  "qwerty123456",
  "qwerty@123",
  "letmein12345",
  "welcome12345",
  "welcome@1",
  "welcome@123",
  "shaids123456",
  "shaids@123",
  "acpce1234567",
  "acpce@123",
]);

function validatePasswordPolicy(password: string, email: string, name: string): string | null {
  if (password.length < 8) {
    return "Password must be at least 8 characters long.";
  }
  if (password.length > 128) {
    return "Password must be 128 characters or fewer.";
  }
  if (!password.trim()) {
    return "Password cannot be empty whitespace.";
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must include at least one uppercase letter.";
  }
  if (!/[a-z]/.test(password)) {
    return "Password must include at least one lowercase letter.";
  }
  if (!/\d/.test(password)) {
    return "Password must include at least one number.";
  }
  if (!/[^A-Za-z0-9\s]/.test(password)) {
    return "Password must include at least one symbol.";
  }
  const lower = password.toLowerCase();
  if (COMMON_WEAK_PASSWORDS.has(lower) || /^(.)\1+$/.test(password)) {
    return "Please choose a stronger, unique password.";
  }
  const emailLocal = email.split("@")[0]?.toLowerCase() || "";
  if (emailLocal.length >= 4 && lower.includes(emailLocal)) {
    return "Password must not contain your email username.";
  }
  const cleanName = name.trim().toLowerCase();
  if (cleanName.length >= 4 && lower.includes(cleanName)) {
    return "Password must not contain your name.";
  }
  return null;
}

export async function GET(request: NextRequest) {
  const ip = getClientIp(request);
  const rate = await checkDistributedRateLimit(`verify-invite:${ip}`, 20, 10 * 60 * 1000);
  if (!rate.allowed) {
    return noStoreJson(
      { valid: false, error: "Too many requests. Please wait a few minutes." },
      429,
      { "Retry-After": String(rate.retryAfterSec) }
    );
  }

  if (!isServiceRoleConfigured) {
    return noStoreJson(
      { valid: false, error: "Admin onboarding is not enabled on this server." },
      503
    );
  }

  const token = request.nextUrl.searchParams.get("token")?.trim() || "";
  if (!TOKEN_FORMAT_REGEX.test(token)) {
    return noStoreJson({ valid: false, error: "Invalid or incomplete invite link." }, 400);
  }

  const tokenHash = hashInviteToken(token);
  const adminClient = getSupabaseAdmin()!;
  const { data, error } = await adminClient
    .from("admin_invites")
    .select("invited_email, invited_name, expires_at, used_at")
    .eq("token_hash", tokenHash)
    .maybeSingle();

  if (error || !data || data.used_at || new Date(data.expires_at).getTime() <= Date.now()) {
    return noStoreJson(
      { valid: false, error: "This invite link is invalid, expired, or has already been used." },
      404
    );
  }

  return noStoreJson({
    valid: true,
    invitedEmail: data.invited_email,
    invitedName: data.invited_name || "",
    expiresAt: data.expires_at,
  });
}

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return noStoreJson({ error: "Cross-origin request denied." }, 403);
  }

  const ip = getClientIp(request);
  const rate = await checkDistributedRateLimit(`accept-invite:${ip}`, 10, 10 * 60 * 1000);
  if (!rate.allowed) {
    return noStoreJson(
      { error: "Too many onboarding attempts. Please try again later." },
      429,
      { "Retry-After": String(rate.retryAfterSec) }
    );
  }

  if (!isServiceRoleConfigured) {
    return noStoreJson({ error: "Admin onboarding service is unavailable." }, 503);
  }

  const parsed = await parseBoundedJson(request);
  if (!parsed.ok) {
    return noStoreJson({ error: parsed.error }, parsed.status);
  }

  const payload = parsed.data;
  const turnstileToken =
    typeof payload.turnstileToken === "string" ? payload.turnstileToken : "";
  const turnstileCheck = await verifyTurnstileToken(turnstileToken, ip);
  if (!turnstileCheck.ok) {
    return noStoreJson(
      { error: turnstileCheck.error || "Please complete the human verification challenge." },
      400
    );
  }

  const token = typeof payload.token === "string" ? payload.token.trim() : "";
  const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
  const displayName = typeof payload.displayName === "string" ? payload.displayName.trim() : "";
  const password = typeof payload.password === "string" ? payload.password : "";

  if (!TOKEN_FORMAT_REGEX.test(token)) {
    return noStoreJson({ error: "Invalid or expired invite link." }, 400);
  }
  if (!isValidEmail(email)) {
    return noStoreJson({ error: "Invalid email address." }, 400);
  }
  if (displayName.length < 2 || displayName.length > 80) {
    return noStoreJson({ error: "Full name must be between 2 and 80 characters." }, 400);
  }

  const passwordErr = validatePasswordPolicy(password, email, displayName);
  if (passwordErr) {
    return noStoreJson({ error: passwordErr }, 400);
  }

  const tokenHash = hashInviteToken(token);
  const nowIso = new Date().toISOString();
  const adminClient = getSupabaseAdmin()!;

  // Atomic single-use claim: only 1 request can mark used_at while valid & email-matched
  const { data: claimedInvite, error: claimError } = await adminClient
    .from("admin_invites")
    .update({ used_at: nowIso })
    .eq("token_hash", tokenHash)
    .eq("invited_email", email)
    .is("used_at", null)
    .gt("expires_at", nowIso)
    .select("id, invited_email, role, created_by")
    .maybeSingle();

  if (claimError || !claimedInvite) {
    return noStoreJson(
      {
        error:
          "Invite link is invalid, expired, already used, or does not match the invited email.",
      },
      400
    );
  }

  const { data: created, error: createError } = await adminClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      full_name: displayName,
      display_name: displayName,
    },
  });

  if (createError || !created?.user) {
    const msg = (createError?.message || "").toLowerCase();
    const isDuplicate =
      msg.includes("already") || msg.includes("registered") || msg.includes("exists");
    if (!isDuplicate) {
      await adminClient
        .from("admin_invites")
        .update({ used_at: null })
        .eq("id", claimedInvite.id);
      return noStoreJson(
        { error: "Could not create your account right now. Please try again." },
        500
      );
    }
    return noStoreJson(
      { error: "An admin account with this email already exists. Sign in via Admin Login." },
      409
    );
  }

  const newUserId = created.user.id;
  const assignedRole: AdminRole =
    claimedInvite.role === "superadmin" ? "superadmin" : "admin";

  // Register role row in public.admin_roles (compensating rollback on failure)
  const { error: roleError } = await adminClient.from("admin_roles").insert({
    user_id: newUserId,
    email,
    display_name: displayName,
    role: assignedRole,
    created_by: claimedInvite.created_by ?? null,
  });

  if (roleError) {
    await adminClient.auth.admin.deleteUser(newUserId);
    await adminClient
      .from("admin_invites")
      .update({ used_at: null })
      .eq("id", claimedInvite.id);
    return noStoreJson({ error: "Failed to provision admin role. Please try again." }, 500);
  }

  await adminClient
    .from("admin_invites")
    .update({ consumed_user_id: newUserId })
    .eq("id", claimedInvite.id);

  await appendAuditLog({
    actorId: newUserId,
    actorEmail: email,
    actorName: displayName,
    action: "USER_ADMIN",
    tableName: "admin_roles",
    recordId: newUserId,
    summary: `Accepted one-time ${assignedRole} invite for ${email}`,
    diff: { inviteId: claimedInvite.id, role: assignedRole },
  });

  return noStoreJson({ success: true, email: created.user.email }, 201);
}
