import { NextResponse } from "next/server";
import {
  checkRateLimit,
  getClientIp,
  getSupabaseAdmin,
  verifyAdminCaller,
} from "@/lib/supabase-admin";

export async function GET(req: Request) {
  const rate = checkRateLimit(`audit-logs:${getClientIp(req)}`, 60, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  const auth = await verifyAdminCaller(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const rawLimit = Number(new URL(req.url).searchParams.get("limit") || "50");
  const limit = Number.isFinite(rawLimit) ? Math.min(100, Math.max(1, Math.trunc(rawLimit))) : 50;

  const adminClient = getSupabaseAdmin()!;
  const { data, error } = await adminClient
    .from("audit_logs")
    .select("id, actor_id, actor_email, actor_name, action, table_name, record_id, summary, diff, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ logs: data || [] });
}
