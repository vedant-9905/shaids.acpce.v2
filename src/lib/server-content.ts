import "server-only";

import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import {
  DEFAULT_FEST_GALLERIES,
  DEFAULT_HOME_CONFIG,
  mapDomainAwardRow,
  mapEventRow,
  mapFestSubEventRow,
  mapHighlightRow,
  mapHomeConfigRow,
  mapNptelRow,
  mapProjectRow,
  mapResourceRow,
  mapStaffRow,
  mapTeamRow,
  mapTopperRow,
  sortAscendingByOrder,
  type ContentSnapshot,
  type DbRow,
  type FestGalleries,
} from "./content-types";
import { isSupabaseConfigured } from "./supabase";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

async function fetchPublicSnapshotUncached(): Promise<ContentSnapshot | undefined> {
  if (!isSupabaseConfigured || !supabaseUrl || !supabaseAnonKey) {
    return undefined;
  }

  try {
    const client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const [
      eventsRes,
      teamRes,
      staffRes,
      resourcesRes,
      projectsRes,
      nptelRes,
      highlightsRes,
      festSubEventsRes,
      festGalleriesRes,
      toppersRes,
      domainAwardsRes,
      homeConfigRes,
    ] = await Promise.all([
      client.from("events").select("*").order("created_at", { ascending: false }),
      client.from("team").select("*").order("created_at", { ascending: true }),
      client.from("staff").select("*").order("created_at", { ascending: true }),
      client.from("resources").select("*").order("created_at", { ascending: false }),
      client.from("projects").select("*").order("created_at", { ascending: false }),
      client.from("nptel").select("*").order("created_at", { ascending: false }),
      client.from("highlights").select("*").order("created_at", { ascending: false }),
      client.from("fest_sub_events").select("*").order("created_at", { ascending: false }),
      client.from("fest_galleries").select("*"),
      client.from("toppers").select("*").order("created_at", { ascending: true }),
      client.from("domain_awards").select("*").order("created_at", { ascending: true }),
      client.from("home_config").select("*"),
    ]);

    const festGalleries: FestGalleries = { ...DEFAULT_FEST_GALLERIES };
    for (const row of (festGalleriesRes.data || []) as DbRow[]) {
      const id = typeof row.id === "string" ? row.id : "";
      if (id === "vectors" || id === "kurukshetra" || id === "rhythms") {
        festGalleries[id] = Array.isArray(row.gallery)
          ? row.gallery.filter((x): x is string => typeof x === "string")
          : [];
      }
    }

    const homeRows = (homeConfigRes.data || []) as DbRow[];
    const primaryHomeRow =
      homeRows.find((r) => r.id === "default") || homeRows.find((r) => r.id === "main") || homeRows[0];

    return {
      events: ((eventsRes.data || []) as DbRow[]).map(mapEventRow),
      team: sortAscendingByOrder(((teamRes.data || []) as DbRow[]).map(mapTeamRow)),
      staff: sortAscendingByOrder(((staffRes.data || []) as DbRow[]).map(mapStaffRow)),
      resources: ((resourcesRes.data || []) as DbRow[]).map(mapResourceRow),
      projects: ((projectsRes.data || []) as DbRow[]).map(mapProjectRow),
      nptel: ((nptelRes.data || []) as DbRow[]).map(mapNptelRow),
      highlights: ((highlightsRes.data || []) as DbRow[]).map(mapHighlightRow),
      festSubEvents: ((festSubEventsRes.data || []) as DbRow[]).map(mapFestSubEventRow),
      festGalleries,
      toppers: sortAscendingByOrder(((toppersRes.data || []) as DbRow[]).map(mapTopperRow)),
      domainAwards: sortAscendingByOrder(
        ((domainAwardsRes.data || []) as DbRow[]).map(mapDomainAwardRow)
      ),
      homeConfig: primaryHomeRow ? mapHomeConfigRow(primaryHomeRow) : DEFAULT_HOME_CONFIG,
    };
  } catch {
    return undefined;
  }
}

/**
 * Tagged server-side snapshot loader (1-hr TTL cuts background Supabase DB egress
 * by 12x while admin saves still invalidate instantly via /api/revalidate + Realtime).
 */
export const getCachedPublicContent = unstable_cache(
  fetchPublicSnapshotUncached,
  ["shaids-public-content-v2"],
  {
    revalidate: 3600,
    tags: [
      "content:all",
      "content:events",
      "content:team",
      "content:staff",
      "content:resources",
      "content:achievements",
      "content:fests",
      "content:home_config",
    ],
  }
);
