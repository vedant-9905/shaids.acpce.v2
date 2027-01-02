"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Database,
  Gauge,
  ImageIcon,
  RefreshCw,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { isEventCompleted, useContent } from "@/context/content-context";
import { parseHeroCarousel, parseHeroNews } from "@/lib/content-types";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { normalizeAcademicYear } from "@/lib/utils";
import { AdminActionButton, AdminSectionHeader } from "./AdminUi";

interface HealthReport {
  ok: boolean;
  supabaseConfigured: boolean;
  serviceRoleConfigured: boolean;
  dbReachable: boolean;
  latencyMs: number;
  timestamp: string;
}

interface AuditLogRow {
  id: string;
  actor_email: string;
  actor_name: string | null;
  action: string;
  table_name: string;
  summary: string;
  created_at: string;
}

interface BrowserPerfMetrics {
  ttfbMs: number | null;
  domInteractiveMs: number | null;
  fcpMs: number | null;
  loadMs: number | null;
  transferKb: number | null;
  effectiveType: string | null;
}

function measureBrowserPerf(): BrowserPerfMetrics {
  if (typeof window === "undefined" || typeof performance === "undefined") {
    return {
      ttfbMs: null,
      domInteractiveMs: null,
      fcpMs: null,
      loadMs: null,
      transferKb: null,
      effectiveType: null,
    };
  }

  const nav = performance.getEntriesByType("navigation")[0] as
    | PerformanceNavigationTiming
    | undefined;
  const fcp = performance
    .getEntriesByType("paint")
    .find((entry) => entry.name === "first-contentful-paint");
  const resources = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
  const totalBytes = resources.reduce((sum, r) => sum + (r.transferSize || 0), 0);
  const conn = (navigator as Navigator & { connection?: { effectiveType?: string } }).connection;

  return {
    ttfbMs: nav ? Math.max(0, Math.round(nav.responseStart - nav.requestStart)) : null,
    domInteractiveMs: nav ? Math.max(0, Math.round(nav.domInteractive)) : null,
    fcpMs: fcp ? Math.max(0, Math.round(fcp.startTime)) : null,
    loadMs: nav && nav.loadEventEnd > 0 ? Math.max(0, Math.round(nav.loadEventEnd)) : null,
    transferKb: totalBytes > 0 ? Math.round(totalBytes / 1024) : null,
    effectiveType: conn?.effectiveType || null,
  };
}

function pct(done: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((done / total) * 100);
}

function BarRow({
  label,
  value,
  max,
  suffix = "",
  colorClass = "bg-[#0e76ff]",
}: {
  label: string;
  value: number;
  max: number;
  suffix?: string;
  colorClass?: string;
}) {
  const widthPct = max > 0 ? Math.max(value > 0 ? 4 : 0, Math.round((value / max) * 100)) : 0;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3 font-mono text-[11px]">
        <span className="text-[#dce8f8]/90 truncate">{label}</span>
        <span className="text-white font-semibold tabular-nums shrink-0">
          {value}
          {suffix}
        </span>
      </div>
      <div className="w-full h-[6px] bg-white/[0.08] overflow-hidden">
        <div
          className={`h-full ${colorClass} transition-[width] duration-500`}
          style={{ width: `${widthPct}%` }}
        />
      </div>
    </div>
  );
}

export default function AdminAnalyticsTab() {
  const {
    events,
    team,
    staff,
    resources,
    projects,
    nptel,
    highlights,
    festSubEvents,
    festGalleries,
    toppers,
    domainAwards,
    homeConfig,
  } = useContent();

  const [health, setHealth] = useState<HealthReport | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(false);
  const [auditLogs, setAuditLogs] = useState<AuditLogRow[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [perf, setPerf] = useState<BrowserPerfMetrics | null>(null);

  const runHealthProbe = useCallback(async () => {
    setCheckingHealth(true);
    const start = performance.now();
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      const latencyMs = Math.max(1, Math.round(performance.now() - start));
      const json = (await res.json()) as Partial<HealthReport>;
      setHealth({
        ok: Boolean(json.ok),
        supabaseConfigured: Boolean(json.supabaseConfigured),
        serviceRoleConfigured: Boolean(json.serviceRoleConfigured),
        dbReachable: Boolean(json.dbReachable),
        latencyMs,
        timestamp: json.timestamp || new Date().toISOString(),
      });
    } catch {
      setHealth({
        ok: false,
        supabaseConfigured: isSupabaseConfigured,
        serviceRoleConfigured: false,
        dbReachable: false,
        latencyMs: Math.max(1, Math.round(performance.now() - start)),
        timestamp: new Date().toISOString(),
      });
    } finally {
      setCheckingHealth(false);
    }
    setPerf(measureBrowserPerf());
  }, []);

  const fetchRecentLogs = useCallback(async () => {
    setLoadingLogs(true);
    try {
      if (!isSupabaseConfigured || !supabase) {
        setAuditLogs([]);
        return;
      }
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) {
        setAuditLogs([]);
        return;
      }
      const res = await fetch("/api/admin/audit-logs?limit=100", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = (await res.json()) as { logs?: AuditLogRow[] };
        setAuditLogs(json.logs || []);
      }
    } catch {
      // Ignore unreachable audit endpoint cleanly
    } finally {
      setLoadingLogs(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function loadInitial() {
      const start = performance.now();
      try {
        const res = await fetch("/api/health", { cache: "no-store" });
        const latencyMs = Math.max(1, Math.round(performance.now() - start));
        const json = (await res.json()) as Partial<HealthReport>;
        if (active) {
          setHealth({
            ok: Boolean(json.ok),
            supabaseConfigured: Boolean(json.supabaseConfigured),
            serviceRoleConfigured: Boolean(json.serviceRoleConfigured),
            dbReachable: Boolean(json.dbReachable),
            latencyMs,
            timestamp: json.timestamp || new Date().toISOString(),
          });
        }
      } catch {
        if (active) {
          setHealth({
            ok: false,
            supabaseConfigured: isSupabaseConfigured,
            serviceRoleConfigured: false,
            dbReachable: false,
            latencyMs: Math.max(1, Math.round(performance.now() - start)),
            timestamp: new Date().toISOString(),
          });
        }
      } finally {
        if (active) setPerf(measureBrowserPerf());
      }

      try {
        if (!isSupabaseConfigured || !supabase) {
          if (active) setAuditLogs([]);
          return;
        }
        const { data } = await supabase.auth.getSession();
        const token = data.session?.access_token;
        if (!token) {
          if (active) setAuditLogs([]);
          return;
        }
        const res = await fetch("/api/admin/audit-logs?limit=100", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (active && res.ok) {
          const json = (await res.json()) as { logs?: AuditLogRow[] };
          setAuditLogs(json.logs || []);
        }
      } catch {
        // Ignore unreachable audit endpoint cleanly
      } finally {
        if (active) setLoadingLogs(false);
      }
    }

    void loadInitial();
    return () => {
      active = false;
    };
  }, []);

  const analytics = useMemo(() => {
    const upcomingEvents = events.filter((e) => !isEventCompleted(e));
    const completedEvents = events.filter((e) => isEventCompleted(e));
    const eventsWithPoster = events.filter((e) => Boolean(e.image_url?.trim())).length;
    const eventsWithBrochure = events.filter((e) => Boolean(e.brochure_url?.trim())).length;
    const eventsWithReg = events.filter((e) => e.has_registration && e.registration_url?.trim()).length;

    const missingTeamPhotos = team.filter((m) => !m.image_url?.trim());
    const missingStaffPhotos = staff.filter((s) => !s.image_url?.trim());
    const staffWithBio = staff.filter((s) => Boolean(s.bio?.trim())).length;

    const heroNewsActive = parseHeroNews(homeConfig.announcement_text).filter(
      (n) => n.active !== false
    ).length;
    const heroSlides = parseHeroCarousel(homeConfig.about_text);
    const heroSlidesWithPhotos = heroSlides.filter((s) => Boolean(s.image_url?.trim())).length;

    const totalGalleryPhotos =
      (festGalleries.vectors?.length || 0) +
      (festGalleries.kurukshetra?.length || 0) +
      (festGalleries.rhythms?.length || 0);

    const supabaseUrlCount = new Set<string>();
    const collect = (val?: string | null) => {
      if (val && val.includes("/storage/v1/object/public/shaids-assets/")) {
        supabaseUrlCount.add(val.split("?")[0]);
      }
    };
    events.forEach((e) => {
      collect(e.image_url);
      collect(e.brochure_url);
      e.gallery_images?.forEach(collect);
    });
    team.forEach((m) => collect(m.image_url));
    staff.forEach((s) => collect(s.image_url));
    projects.forEach((p) => {
      collect(p.image);
      p.gallery?.forEach(collect);
    });
    highlights.forEach((h) => {
      collect(h.image);
      h.gallery?.forEach(collect);
    });
    festSubEvents.forEach((f) => {
      collect(f.image);
      f.eventGallery?.forEach(collect);
    });
    Object.values(festGalleries).forEach((list) => list?.forEach(collect));
    [
      homeConfig.image_events,
      homeConfig.image_team,
      homeConfig.image_resources,
      homeConfig.image_staff,
    ].forEach(collect);
    heroSlides.forEach((s) => collect(s.image_url));

    // Events by category
    const categoryMap = new Map<string, number>();
    events.forEach((e) => {
      const key = e.category || e.type || "Technical Event";
      categoryMap.set(key, (categoryMap.get(key) || 0) + 1);
    });

    // Resources by category
    const resourceMap = new Map<string, number>();
    resources.forEach((r) => {
      const key = r.category || "Notes";
      resourceMap.set(key, (resourceMap.get(key) || 0) + 1);
    });

    // Records by academic year
    const yearMap = new Map<string, number>();
    [...events, ...team, ...projects, ...nptel, ...highlights, ...festSubEvents].forEach((row) => {
      const yr = normalizeAcademicYear(row.academicYear);
      yearMap.set(yr, (yearMap.get(yr) || 0) + 1);
    });

    // Admin activity breakdown from audit logs
    const tableActivityMap = new Map<string, number>();
    const actionMap = new Map<string, number>();
    const actorMap = new Map<string, number>();
    auditLogs.forEach((log) => {
      tableActivityMap.set(log.table_name, (tableActivityMap.get(log.table_name) || 0) + 1);
      actionMap.set(log.action, (actionMap.get(log.action) || 0) + 1);
      const actor = log.actor_name || log.actor_email;
      actorMap.set(actor, (actorMap.get(actor) || 0) + 1);
    });

    const totalRecords =
      events.length +
      team.length +
      staff.length +
      resources.length +
      projects.length +
      nptel.length +
      highlights.length +
      festSubEvents.length +
      toppers.length +
      domainAwards.length;

    return {
      totalRecords,
      upcomingEvents: upcomingEvents.length,
      completedEvents: completedEvents.length,
      eventsWithPoster,
      eventsWithBrochure,
      eventsWithReg,
      missingTeamPhotos,
      missingStaffPhotos,
      staffWithBio,
      heroNewsActive,
      heroSlidesCount: heroSlides.length,
      heroSlidesWithPhotos,
      totalGalleryPhotos,
      hostedAssetCount: supabaseUrlCount.size,
      categoryRows: Array.from(categoryMap.entries()).sort((a, b) => b[1] - a[1]),
      resourceRows: Array.from(resourceMap.entries()).sort((a, b) => b[1] - a[1]),
      yearRows: Array.from(yearMap.entries()).sort((a, b) => b[0].localeCompare(a[0])),
      tableActivityRows: Array.from(tableActivityMap.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6),
      actorRows: Array.from(actorMap.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5),
      festCounts: [
        {
          label: "VECTORS (Technical)",
          subEvents: festSubEvents.filter((s) => s.festId === "vectors").length,
          photos: festGalleries.vectors?.length || 0,
          color: "bg-emerald-400",
        },
        {
          label: "KURUKSHETRA (Sports)",
          subEvents: festSubEvents.filter((s) => s.festId === "kurukshetra").length,
          photos: festGalleries.kurukshetra?.length || 0,
          color: "bg-amber-400",
        },
        {
          label: "RHYTHMS (Cultural)",
          subEvents: festSubEvents.filter((s) => s.festId === "rhythms").length,
          photos: festGalleries.rhythms?.length || 0,
          color: "bg-rose-400",
        },
      ],
    };
  }, [
    events,
    team,
    staff,
    resources,
    projects,
    nptel,
    highlights,
    festSubEvents,
    festGalleries,
    toppers,
    domainAwards,
    homeConfig,
    auditLogs,
  ]);

  const maxCategory = Math.max(1, ...analytics.categoryRows.map(([, v]) => v));
  const maxResource = Math.max(1, ...analytics.resourceRows.map(([, v]) => v));
  const maxYear = Math.max(1, ...analytics.yearRows.map(([, v]) => v));
  const maxTableActivity = Math.max(1, ...analytics.tableActivityRows.map(([, v]) => v));
  const maxFestCount = Math.max(
    1,
    ...analytics.festCounts.map((f) => f.subEvents + f.photos)
  );

  const teamCoverage = pct(team.length - analytics.missingTeamPhotos.length, team.length);
  const staffCoverage = pct(staff.length - analytics.missingStaffPhotos.length, staff.length);
  const posterCoverage = pct(analytics.eventsWithPoster, events.length);

  return (
    <div className="space-y-12">
      <AdminSectionHeader
        title="Web Analytics & Site Health"
        description="Privacy-first, zero-cookie diagnostics: live Supabase health, browser speed, asset coverage, content distribution, and admin activity."
        actions={
          <AdminActionButton
            label={checkingHealth ? "PROBING..." : "RUN LIVE CHECK"}
            variant="secondary"
            disabled={checkingHealth}
            icon={<RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />}
            onClick={() => {
              void runHealthProbe();
              void fetchRecentLogs();
            }}
          />
        }
      />

      {/* Top Live KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
        {[
          {
            label: "API HEALTH LATENCY",
            value: health ? `${health.latencyMs}ms` : "—",
            sub: health
              ? health.ok
                ? "Supabase & API reachable"
                : "Connection issue"
              : "Measuring...",
            icon: Zap,
          },
          {
            label: "TOTAL LIVE RECORDS",
            value: String(analytics.totalRecords),
            sub: `${analytics.upcomingEvents} upcoming · ${analytics.completedEvents} completed`,
            icon: Database,
          },
          {
            label: "HOSTED SUPABASE FILES",
            value: String(analytics.hostedAssetCount),
            sub: `${analytics.totalGalleryPhotos} fest gallery photos`,
            icon: ImageIcon,
          },
          {
            label: "RECENT ADMIN ACTIONS",
            value: loadingLogs ? "—" : String(auditLogs.length),
            sub: "Latest 100 audit_logs entries",
            icon: Activity,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="relative pt-5 border-t border-dotted border-white/[0.2]">
              <span
                aria-hidden="true"
                className="absolute top-[-3px] left-0 w-[6px] h-[6px] bg-[#0e76ff]"
              />
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-mono text-[10.5px] font-medium uppercase tracking-[1.2px] text-[#8a98ab]">
                  {kpi.label}
                </span>
                <Icon className="w-3.5 h-3.5 text-[#60a5fa] shrink-0" aria-hidden="true" />
              </div>
              <div className="font-sans text-3xl md:text-4xl font-normal tracking-[-0.04em] text-white tabular-nums leading-none">
                {kpi.value}
              </div>
              <p className="mt-2 font-sans text-[13px] text-[#dce8f8]/78">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Infrastructure Health + Real Browser Speed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="admin-panel p-6 md:p-7 space-y-5">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] bg-[#0e76ff]"
          />
          <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[1.2px] text-[#60a5fa]">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            Live Infrastructure Status
          </div>

          <div className="divide-y divide-dotted divide-white/[0.14] font-mono text-xs">
            {[
              {
                label: "Supabase Client Config",
                ok: health?.supabaseConfigured ?? isSupabaseConfigured,
                text: health?.supabaseConfigured ? "CONFIGURED" : "DEMO / UNSET",
              },
              {
                label: "Database Connectivity",
                ok: Boolean(health?.dbReachable),
                text: health ? (health.dbReachable ? "ONLINE" : "UNREACHABLE") : "CHECKING...",
              },
              {
                label: "Service Role (Admin APIs)",
                ok: Boolean(health?.serviceRoleConfigured),
                text: health?.serviceRoleConfigured ? "READY" : "NOT SET",
              },
              {
                label: "Server ISR Cache TTL",
                ok: true,
                text: "3600S (1 HR) + INSTANT REVALIDATE",
              },
              {
                label: "Upload Pipeline",
                ok: true,
                text: "WEBP ≤1280PX · Q=0.76 · 1Y CACHE",
              },
              {
                label: "Hero Carousel & News",
                ok: analytics.heroSlidesCount >= 4,
                text: `${analytics.heroSlidesWithPhotos}/${analytics.heroSlidesCount} SLIDE PHOTOS · ${analytics.heroNewsActive} NEWS LIVE`,
              },
            ].map((row) => (
              <div key={row.label} className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-[#dce8f8]/85">{row.label}</span>
                <span
                  className={`inline-flex items-center gap-1.5 font-semibold shrink-0 ${
                    row.ok ? "text-emerald-300" : "text-amber-300"
                  }`}
                >
                  {row.ok ? (
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {row.text}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="admin-panel p-6 md:p-7 space-y-5">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] bg-[#0e76ff]"
          />
          <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[1.2px] text-[#60a5fa]">
            <Gauge className="w-4 h-4" aria-hidden="true" />
            Current Session Browser Performance
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { label: "TTFB", value: perf?.ttfbMs != null ? `${perf.ttfbMs} ms` : "—" },
              { label: "FIRST CONTENTFUL PAINT", value: perf?.fcpMs != null ? `${perf.fcpMs} ms` : "—" },
              {
                label: "DOM INTERACTIVE",
                value: perf?.domInteractiveMs != null ? `${perf.domInteractiveMs} ms` : "—",
              },
              { label: "FULL LOAD", value: perf?.loadMs != null ? `${perf.loadMs} ms` : "—" },
              {
                label: "TRANSFERRED RESOURCES",
                value: perf?.transferKb != null ? `${perf.transferKb} KB` : "—",
              },
              {
                label: "NETWORK CLASS",
                value: perf?.effectiveType ? perf.effectiveType.toUpperCase() : "N/A",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="p-3.5 bg-[#020612]/65 border border-white/[0.1] space-y-1"
              >
                <div className="font-mono text-[10px] uppercase tracking-[1.1px] text-[#8a98ab]">
                  {item.label}
                </div>
                <div className="font-sans text-xl font-medium text-white tabular-nums">
                  {item.value}
                </div>
              </div>
            ))}
          </div>

          <p className="font-sans text-[13px] text-[#dce8f8]/78 leading-relaxed">
            Measured live from this browser tab via Navigation Timing &amp; Paint API (no cookies or
            external trackers).
          </p>
        </section>
      </div>

      {/* Content Completeness & Missing Assets */}
      <section className="admin-panel p-6 md:p-7 space-y-6">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] bg-[#0e76ff]"
        />
        <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[1.2px] text-[#60a5fa]">
          <BarChart3 className="w-4 h-4" aria-hidden="true" />
          Content Quality &amp; Media Coverage Audit
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <BarRow
            label="Committee Portraits Uploaded"
            value={teamCoverage}
            max={100}
            suffix={`% (${team.length - analytics.missingTeamPhotos.length}/${team.length})`}
            colorClass={teamCoverage >= 80 ? "bg-emerald-400" : "bg-amber-400"}
          />
          <BarRow
            label="Faculty Portraits Uploaded"
            value={staffCoverage}
            max={100}
            suffix={`% (${staff.length - analytics.missingStaffPhotos.length}/${staff.length})`}
            colorClass={staffCoverage >= 80 ? "bg-emerald-400" : "bg-amber-400"}
          />
          <BarRow
            label="Event Posters Uploaded"
            value={posterCoverage}
            max={100}
            suffix={`% (${analytics.eventsWithPoster}/${events.length})`}
            colorClass={posterCoverage >= 80 ? "bg-emerald-400" : "bg-[#0e76ff]"}
          />
          <BarRow
            label="Event Brochures Attached"
            value={pct(analytics.eventsWithBrochure, events.length)}
            max={100}
            suffix={`% (${analytics.eventsWithBrochure}/${events.length})`}
            colorClass="bg-cyan-400"
          />
          <BarRow
            label="Events w/ Live Registration Link"
            value={pct(analytics.eventsWithReg, events.length)}
            max={100}
            suffix={`% (${analytics.eventsWithReg}/${events.length})`}
            colorClass="bg-[#0e76ff]"
          />
          <BarRow
            label="Faculty Profiles w/ Bio"
            value={pct(analytics.staffWithBio, staff.length)}
            max={100}
            suffix={`% (${analytics.staffWithBio}/${staff.length})`}
            colorClass="bg-lime-400"
          />
        </div>

        {(analytics.missingTeamPhotos.length > 0 || analytics.missingStaffPhotos.length > 0) && (
          <div className="pt-5 border-t border-dotted border-white/[0.14] grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-[11px]">
            {analytics.missingTeamPhotos.length > 0 && (
              <div className="p-4 bg-amber-500/[0.08] border border-amber-400/25 space-y-1.5">
                <div className="text-amber-300 font-semibold uppercase tracking-[1.1px]">
                  Missing Committee Portraits ({analytics.missingTeamPhotos.length})
                </div>
                <p className="text-[#eaf0f6]/85 font-sans text-[13px] leading-relaxed">
                  {analytics.missingTeamPhotos
                    .slice(0, 8)
                    .map((m) => m.name)
                    .join(", ")}
                  {analytics.missingTeamPhotos.length > 8
                    ? ` +${analytics.missingTeamPhotos.length - 8} more`
                    : ""}
                </p>
              </div>
            )}
            {analytics.missingStaffPhotos.length > 0 && (
              <div className="p-4 bg-amber-500/[0.08] border border-amber-400/25 space-y-1.5">
                <div className="text-amber-300 font-semibold uppercase tracking-[1.1px]">
                  Missing Faculty Portraits ({analytics.missingStaffPhotos.length})
                </div>
                <p className="text-[#eaf0f6]/85 font-sans text-[13px] leading-relaxed">
                  {analytics.missingStaffPhotos
                    .slice(0, 8)
                    .map((s) => s.name)
                    .join(", ")}
                  {analytics.missingStaffPhotos.length > 8
                    ? ` +${analytics.missingStaffPhotos.length - 8} more`
                    : ""}
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Distribution Breakdown Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="admin-panel p-6 md:p-7 space-y-5">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] bg-[#0e76ff]"
          />
          <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[1.2px] text-[#60a5fa]">
            Events by Category ({events.length})
          </h3>
          <div className="space-y-3.5">
            {analytics.categoryRows.length === 0 ? (
              <p className="font-mono text-xs text-[#9aa9bc]">No events recorded yet.</p>
            ) : (
              analytics.categoryRows.map(([cat, count]) => (
                <BarRow key={cat} label={cat} value={count} max={maxCategory} />
              ))
            )}
          </div>

          <div className="pt-5 border-t border-dotted border-white/[0.14] space-y-3.5">
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-[1.2px] text-[#60a5fa]">
              Flagship Fests (Sub-Events + Gallery Photos)
            </h4>
            {analytics.festCounts.map((fest) => (
              <BarRow
                key={fest.label}
                label={fest.label}
                value={fest.subEvents + fest.photos}
                max={maxFestCount}
                suffix={` (${fest.subEvents} ev · ${fest.photos} img)`}
                colorClass={fest.color}
              />
            ))}
          </div>
        </section>

        <section className="admin-panel p-6 md:p-7 space-y-5">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] bg-[#0e76ff]"
          />
          <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[1.2px] text-[#60a5fa]">
            Resources by Category ({resources.length})
          </h3>
          <div className="space-y-3.5">
            {analytics.resourceRows.length === 0 ? (
              <p className="font-mono text-xs text-[#9aa9bc]">No resources recorded yet.</p>
            ) : (
              analytics.resourceRows.map(([cat, count]) => (
                <BarRow
                  key={cat}
                  label={cat}
                  value={count}
                  max={maxResource}
                  colorClass="bg-cyan-400"
                />
              ))
            )}
          </div>

          <div className="pt-5 border-t border-dotted border-white/[0.14] space-y-3.5">
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-[1.2px] text-[#60a5fa]">
              Records by Academic Year
            </h4>
            {analytics.yearRows.map(([yr, count]) => (
              <BarRow
                key={yr}
                label={`A.Y. ${yr}`}
                value={count}
                max={maxYear}
                colorClass="bg-lime-400"
              />
            ))}
          </div>
        </section>
      </div>

      {/* Admin Activity Breakdown */}
      <section className="admin-panel p-6 md:p-7 space-y-5">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] bg-[#0e76ff]"
        />
        <div className="flex items-center justify-between gap-4">
          <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[1.2px] text-[#60a5fa]">
            Recent Admin Activity by Table ({auditLogs.length} entries)
          </h3>
          <span className="font-mono text-[10.5px] uppercase tracking-[1.1px] text-[#9aa9bc]">
            Toppers: {toppers.length} · Awards: {domainAwards.length}
          </span>
        </div>

        {loadingLogs ? (
          <p className="font-mono text-xs text-[#9aa9bc]">Loading activity metrics...</p>
        ) : analytics.tableActivityRows.length === 0 ? (
          <p className="font-mono text-xs text-[#9aa9bc]">
            No audit log entries available yet (requires live Supabase service role).
          </p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-3.5">
              {analytics.tableActivityRows.map(([tbl, count]) => (
                <BarRow key={tbl} label={tbl} value={count} max={maxTableActivity} />
              ))}
            </div>
            <div className="space-y-2 font-mono text-xs">
              <div className="text-[10.5px] uppercase tracking-[1.2px] text-[#8a98ab] mb-2">
                Most Active Contributors
              </div>
              {analytics.actorRows.map(([actor, count]) => (
                <div
                  key={actor}
                  className="py-2 border-b border-dotted border-white/[0.12] flex items-center justify-between gap-4"
                >
                  <span className="text-white truncate">{actor}</span>
                  <span className="text-[#93c5fd] font-semibold tabular-nums shrink-0">
                    {count} action{count === 1 ? "" : "s"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* External Visitor Traffic & Free-Tier Guidance */}
      <section className="admin-panel p-6 md:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] bg-[#0e76ff]"
        />
        <div className="space-y-2 max-w-2xl">
          <div className="font-mono text-[11px] font-semibold uppercase tracking-[1.2px] text-[#60a5fa]">
            Vercel Web Analytics &amp; Speed Insights (Wired In · Free Hobby Tier)
          </div>
          <p className="text-[14px] text-[#dce8f8]/86 leading-relaxed">
            Cookieless, first-party{" "}
            <strong className="font-semibold text-white">Vercel Web Analytics</strong> (50,000
            events/month free) and{" "}
            <strong className="font-semibold text-white">Speed Insights</strong> (10,000 Core Web
            Vitals/30 days free) are integrated sitewide with{" "}
            <code className="font-mono text-white/90">/admin</code> excluded and zero Supabase
            writes — aligned with our{" "}
            <Link
              href="/privacy"
              className="text-white underline underline-offset-4 decoration-white/40 hover:text-[#93c5fd]"
            >
              Privacy Policy
            </Link>
            . Enable both toggles once inside your Vercel project dashboard to start viewing live
            visitor charts, referrers, and real-user Web Vitals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href="https://vercel.com/dashboard"
            target="_blank"
            rel="noopener noreferrer"
            className="ui-button primary allow-parent-hover has-icon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
          >
            <span className="content btn-primary theme-dark">
              <span className="btn-content">
                <span>VERCEL DASHBOARD</span>
                <span>VERCEL DASHBOARD</span>
              </span>
            </span>
            <span className="icon btn-accent shrink-0">
              <span className="btn-icon-roll">
                <span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </span>
            </span>
          </a>
          <a
            href="https://supabase.com/dashboard"
            target="_blank"
            rel="noopener noreferrer"
            className="ui-button secondary allow-parent-hover has-icon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
          >
            <span className="content btn-secondary theme-dark !backdrop-blur-none">
              <span className="btn-content">
                <span>SUPABASE USAGE</span>
                <span>SUPABASE USAGE</span>
              </span>
            </span>
            <span className="icon btn-secondary theme-dark !backdrop-blur-none shrink-0">
              <span className="btn-icon-roll">
                <span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </span>
            </span>
          </a>
        </div>
      </section>
    </div>
  );
}
