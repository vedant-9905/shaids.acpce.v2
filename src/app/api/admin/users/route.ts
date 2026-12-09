import { NextResponse } from "next/server";
import {
  appendAuditLog,
  checkRateLimit,
  getClientIp,
  getSupabaseAdmin,
  requireSuperadminCaller,
  type AdminRole,
} from "@/lib/supabase-admin";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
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
  const rate = checkRateLimit(`admin-users:${getClientIp(req)}`, 60, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  const auth = await requireSuperadminCaller(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const adminClient = getSupabaseAdmin()!;
  const { data, error } = await adminClient
    .from("admin_roles")
    .select("user_id, email, display_name, role, created_by, created_at")
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ users: data || [] });
}

export async function POST(req: Request) {
  const rate = checkRateLimit(`admin-users-write:${getClientIp(req)}`, 30, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  const auth = await requireSuperadminCaller(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: {
    email?: unknown;
    password?: unknown;
    displayName?: unknown;
    role?: unknown;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const displayName =
    typeof body.displayName === "string" ? body.displayName.trim().slice(0, 100) : "";
  const role: AdminRole = body.role === "superadmin" ? "superadmin" : "admin";

  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Please provide a valid email address." }, { status: 400 });
  }
  if (password.length < MIN_ADMIN_PASSWORD_LEN) {
    return NextResponse.json(
      { error: `Password must be at least ${MIN_ADMIN_PASSWORD_LEN} characters.` },
      { status: 400 }
    );
  }
  if (!displayName) {
    return NextResponse.json({ error: "Display name is required." }, { status: 400 });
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
    return NextResponse.json(
      { error: createError?.message || "Failed to create auth user." },
      { status: 400 }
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
    return NextResponse.json({ error: roleError.message }, { status: 500 });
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

  return NextResponse.json({ user: insertedRole }, { status: 201 });
}

export async function PATCH(req: Request) {
  const auth = await requireSuperadminCaller(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: { userId?: unknown; displayName?: unknown; role?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const userId = typeof body.userId === "string" ? body.userId.trim() : "";
  if (!userId) {
    return NextResponse.json({ error: "userId is required." }, { status: 400 });
  }

  const adminClient = getSupabaseAdmin()!;
  const { data: target, error: fetchError } = await adminClient
    .from("admin_roles")
    .select("user_id, email, display_name, role")
    .eq("user_id", userId)
    .maybeSingle();

  if (fetchError || !target) {
    return NextResponse.json({ error: "Admin record not found." }, { status: 404 });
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
      return NextResponse.json(
        { error: "Cannot demote the sole remaining superadmin." },
        { status: 400 }
      );
    }
  }

  const { data: updated, error: updateError } = await adminClient
    .from("admin_roles")
    .update({ role: nextRole, display_name: nextDisplayName })
    .eq("user_id", userId)
    .select("user_id, email, display_name, role, created_by, created_at")
    .single();

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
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

  return NextResponse.json({ user: updated });
}

export async function DELETE(req: Request) {
  const auth = await requireSuperadminCaller(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let userId = new URL(req.url).searchParams.get("userId")?.trim() || "";
  if (!userId) {
    try {
      const body = (await req.json()) as { userId?: unknown };
      if (typeof body.userId === "string") {
        userId = body.userId.trim();
      }
    } catch {
      // Fall through to missing userId validation
    }
  }

  if (!userId) {
    return NextResponse.json({ error: "userId is required." }, { status: 400 });
  }

  if (userId === auth.user.id) {
    return NextResponse.json(
      { error: "You cannot delete your own active superadmin account." },
      { status: 400 }
    );
  }

  const adminClient = getSupabaseAdmin()!;
  const { data: target, error: fetchError } = await adminClient
    .from("admin_roles")
    .select("user_id, email, role")
    .eq("user_id", userId)
    .maybeSingle();

  if (fetchError || !target) {
    return NextResponse.json({ error: "Admin record not found." }, { status: 404 });
  }

  if (target.role === "superadmin") {
    const superadminCount = await countSuperadmins();
    if (superadminCount <= 1) {
      return NextResponse.json(
        { error: "Cannot delete the sole remaining superadmin." },
        { status: 400 }
      );
    }
  }

  const { error: deleteRoleError } = await adminClient
    .from("admin_roles")
    .delete()
    .eq("user_id", userId);

  if (deleteRoleError) {
    return NextResponse.json({ error: deleteRoleError.message }, { status: 500 });
  }

  const { error: deleteAuthError } = await adminClient.auth.admin.deleteUser(userId);
  if (deleteAuthError) {
    return NextResponse.json({ error: deleteAuthError.message }, { status: 500 });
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

  return NextResponse.json({ deleted: true, userId });
}
