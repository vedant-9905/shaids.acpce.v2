import { NextResponse } from "next/server";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { isServiceRoleConfigured } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

/**
 * Safe configuration and database connectivity probe without exposing secrets.
 */
export async function GET() {
  let dbReachable = false;

  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase
        .from("home_config")
        .select("id", { count: "exact", head: true });
      dbReachable = !error;
    } catch {
      dbReachable = false;
    }
  }

  return NextResponse.json(
    {
      ok: !isSupabaseConfigured || dbReachable,
      supabaseConfigured: isSupabaseConfigured,
      serviceRoleConfigured: isServiceRoleConfigured,
      dbReachable,
      timestamp: new Date().toISOString(),
    },
    {
      status: !isSupabaseConfigured || dbReachable ? 200 : 503,
      headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
    }
  );
}
