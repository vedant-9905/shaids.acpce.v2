import {
  appendAuditLog,
  checkDistributedRateLimit,
  getClientIp,
  getSupabaseAdmin,
  isSameOriginRequest,
  noStoreJson,
  parseBoundedJson,
  requireSuperadminCaller,
  type AdminRole,
} from "@/lib/supabase-admin";
import { isValidEmail } from "@/lib/utils";

const MIN_ADMIN_PASSWORD_LEN = 10;

async function countSuperadmins(): Promise<number> {
  const adminClient = getSupabaseAdmin();
  if (!adminClient) return 0;
  const { count } = await adminClient
    .from("admin_roles")
    .select("user_id", { count: "exact", head: true })
    .eq("role", "superadmin");
  return count ?? 0;
}

export async function GET(req: Request) {
  const rate = await checkDistributedRateLimit(`admin-users:${getClientIp(req)}`, 60, 60_000);
  if (!rate.allowed) {
    return noStoreJson({ error: "Too many requests." }, 429, {
      "Retry-After": String(rate.retryAfterSec),
    });
  }

  const auth = await requireSuperadminCaller(req);
  if (!auth.ok) {
    return noStoreJson({ error: auth.error }, auth.status);
  }

  const adminClient = getSupabaseAdmin()!;
  const { data, error } = await adminClient
    .from("admin_roles")
    .select("user_id, email, display_name, role, created_by, created_at")
    .order("created_at", { ascending: true });

  if (error) {
    return noStoreJson({ error: error.message }, 500);
  }

  return noStoreJson({ users: data || [] });
}

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return noStoreJson({ error: "Cross-origin request denied." }, 403);
  }

  const rate = await checkDistributedRateLimit(`admin-users-write:${getClientIp(req)}`, 30, 60_000);
  if (!rate.allowed) {
    return noStoreJson({ error: "Too many requests." }, 429, {
      "Retry-After": String(rate.retryAfterSec),
    });
  }

  const auth = await requireSuperadminCaller(req);
  if (!auth.ok) {
    return noStoreJson({ error: auth.error }, auth.status);
  }

  const parsed = await parseBoundedJson(req);
  if (!parsed.ok) {
    return noStoreJson({ error: parsed.error }, parsed.status);
  }
  const body = parsed.data;

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const displayName =
    typeof body.displayName === "string" ? body.displayName.trim().slice(0, 100) : "";
  const role: AdminRole = body.role === "superadmin" ? "superadmin" : "admin";

  if (!isValidEmail(email)) {
    return noStoreJson({ error: "Please provide a valid email address." }, 400);
  }
  if (password.length < MIN_ADMIN_PASSWORD_LEN) {
    return noStoreJson(
      { error: `Password must be at least ${MIN_ADMIN_PASSWORD_LEN} characters.` },
      400
    );
  }
  if (!displayName) {
    return noStoreJson({ error: "Display name is required." }, 400);
  }

  const adminClient = getSupabaseAdmin()!;
  const { data: created, error: createError } = await adminClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      full_name: displayName,
      display_name: displayName,
    },
  });

  if (createError || !created.user) {
    return noStoreJson(
      { error: createError?.message || "Failed to create auth user." },
      400
    );
  }

  const newUserId = created.user.id;
  const { data: insertedRole, error: roleError } = await adminClient
    .from("admin_roles")
    .insert({
      user_id: newUserId,
      email,
      display_name: displayName,
      role,
      created_by: auth.user.id,
    })
    .select("user_id, email, display_name, role, created_by, created_at")
    .single();

  if (roleError) {
    // Compensating rollback so auth.users never orphans without an admin_roles entry
    await adminClient.auth.admin.deleteUser(newUserId);
    return noStoreJson({ error: roleError.message }, 500);
  }

  await appendAuditLog({
    actorId: auth.user.id,
    actorEmail: auth.user.email,
    actorName: auth.displayName,
    action: "USER_ADMIN",
    tableName: "admin_roles",
    recordId: newUserId,
    summary: `Created ${role} account for ${email}`,
    diff: { email, displayName, role },
  });

  return noStoreJson({ user: insertedRole }, 201);
}

export async function PATCH(req: Request) {
  if (!isSameOriginRequest(req)) {
    return noStoreJson({ error: "Cross-origin request denied." }, 403);
  }

  const rate = await checkDistributedRateLimit(`admin-users-write:${getClientIp(req)}`, 30, 60_000);
  if (!rate.allowed) {
    return noStoreJson({ error: "Too many requests." }, 429, {
      "Retry-After": String(rate.retryAfterSec),
    });
  }

  const auth = await requireSuperadminCaller(req);
  if (!auth.ok) {
    return noStoreJson({ error: auth.error }, auth.status);
  }

  const parsed = await parseBoundedJson(req);
  if (!parsed.ok) {
    return noStoreJson({ error: parsed.error }, parsed.status);
  }
  const body = parsed.data;

  const userId = typeof body.userId === "string" ? body.userId.trim() : "";
  if (!userId) {
    return noStoreJson({ error: "userId is required." }, 400);
  }

  const adminClient = getSupabaseAdmin()!;
  const { data: target, error: fetchError } = await adminClient
    .from("admin_roles")
    .select("user_id, email, display_name, role")
    .eq("user_id", userId)
    .maybeSingle();

  if (fetchError || !target) {
    return noStoreJson({ error: "Admin record not found." }, 404);
  }

  const nextRole: AdminRole =
    body.role === "superadmin" || body.role === "admin" ? body.role : target.role;
  const nextDisplayName =
    typeof body.displayName === "string"
      ? body.displayName.trim().slice(0, 100)
      : target.display_name;

  if (target.role === "superadmin" && nextRole !== "superadmin") {
    const superadminCount = await countSuperadmins();
    if (superadminCount <= 1) {
      return noStoreJson({ error: "Cannot demote the sole remaining superadmin." }, 400);
    }
  }

  const { data: updated, error: updateError } = await adminClient
    .from("admin_roles")
    .update({ role: nextRole, display_name: nextDisplayName })
    .eq("user_id", userId)
    .select("user_id, email, display_name, role, created_by, created_at")
    .single();

  if (updateError) {
    return noStoreJson({ error: updateError.message }, 500);
  }

  if (nextDisplayName !== target.display_name && nextDisplayName) {
    await adminClient.auth.admin.updateUserById(userId, {
      user_metadata: { full_name: nextDisplayName, display_name: nextDisplayName },
    });
  }

  await appendAuditLog({
    actorId: auth.user.id,
    actorEmail: auth.user.email,
    actorName: auth.displayName,
    action: "USER_ADMIN",
    tableName: "admin_roles",
    recordId: userId,
    summary: `Updated ${target.email} (${nextRole})`,
    diff: {
      before: { role: target.role, displayName: target.display_name },
      after: { role: nextRole, displayName: nextDisplayName },
    },
  });

  return noStoreJson({ user: updated });
}

export async function DELETE(req: Request) {
  if (!isSameOriginRequest(req)) {
    return noStoreJson({ error: "Cross-origin request denied." }, 403);
  }

  const rate = await checkDistributedRateLimit(`admin-users-write:${getClientIp(req)}`, 30, 60_000);
  if (!rate.allowed) {
    return noStoreJson({ error: "Too many requests." }, 429, {
      "Retry-After": String(rate.retryAfterSec),
    });
  }

  const auth = await requireSuperadminCaller(req);
  if (!auth.ok) {
    return noStoreJson({ error: auth.error }, auth.status);
  }

  let userId = new URL(req.url).searchParams.get("userId")?.trim() || "";
  if (!userId) {
    const parsed = await parseBoundedJson(req, 2048);
    if (parsed.ok && typeof parsed.data.userId === "string") {
      userId = parsed.data.userId.trim();
    }
  }

  if (!userId) {
    return noStoreJson({ error: "userId is required." }, 400);
  }

  if (userId === auth.user.id) {
    return noStoreJson(
      { error: "You cannot delete your own active superadmin account." },
      400
    );
  }

  const adminClient = getSupabaseAdmin()!;
  const { data: target, error: fetchError } = await adminClient
    .from("admin_roles")
    .select("user_id, email, display_name, role, created_by, created_at")
    .eq("user_id", userId)
    .maybeSingle();

  if (fetchError || !target) {
    return noStoreJson({ error: "Admin record not found." }, 404);
  }

  if (target.role === "superadmin") {
    const superadminCount = await countSuperadmins();
    if (superadminCount <= 1) {
      return noStoreJson({ error: "Cannot delete the sole remaining superadmin." }, 400);
    }
  }

  const { error: deleteRoleError } = await adminClient
    .from("admin_roles")
    .delete()
    .eq("user_id", userId);

  if (deleteRoleError) {
    return noStoreJson({ error: deleteRoleError.message }, 500);
  }

  const { error: deleteAuthError } = await adminClient.auth.admin.deleteUser(userId);
  if (deleteAuthError) {
    // Compensating rollback so admin_roles stays consistent if auth deletion fails
    await adminClient.from("admin_roles").insert({
      user_id: target.user_id,
      email: target.email,
      display_name: target.display_name,
      role: target.role,
      created_by: target.created_by,
      created_at: target.created_at,
    });
    return noStoreJson({ error: deleteAuthError.message }, 500);
  }

  await appendAuditLog({
    actorId: auth.user.id,
    actorEmail: auth.user.email,
    actorName: auth.displayName,
    action: "USER_ADMIN",
    tableName: "admin_roles",
    recordId: userId,
    summary: `Removed ${target.role} account ${target.email}`,
    diff: { email: target.email, role: target.role },
  });

  return noStoreJson({ deleted: true, userId });
}
