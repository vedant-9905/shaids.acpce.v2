"use client";

import { useCallback } from "react";
import dynamic from "next/dynamic";
import TextReveal from "@/components/TextReveal";
import { useContent } from "@/context/content-context";
import { useQueryParam } from "@/lib/use-query-param";
import AdminShell, { useAdminAuth } from "./AdminShell";
import AdminOverviewTab from "./AdminOverviewTab";

function AdminTabFallback() {
  return (
    <div className="admin-panel p-10 flex items-center justify-center font-mono text-[11px] uppercase tracking-[1.2px] text-[#9aa9bc]">
      <div className="w-4 h-4 border-2 border-[#0e76ff] border-t-transparent rounded-full animate-spin mr-3" />
      LOADING MODULE...
    </div>
  );
}

const AdminAnalyticsTab = dynamic(() => import("./AdminAnalyticsTab"), {
  loading: AdminTabFallback,
});
const AdminEventsTab = dynamic(() => import("./AdminEventsTab"), { loading: AdminTabFallback });
const AdminFestsTab = dynamic(() => import("./AdminFestsTab"), { loading: AdminTabFallback });
const AdminAchievementsTab = dynamic(() => import("./AdminAchievementsTab"), {
  loading: AdminTabFallback,
});
const AdminTeamTab = dynamic(
  () => import("./AdminPeopleTabs").then((m) => ({ default: m.AdminTeamTab })),
  { loading: AdminTabFallback }
);
const AdminStaffTab = dynamic(
  () => import("./AdminPeopleTabs").then((m) => ({ default: m.AdminStaffTab })),
  { loading: AdminTabFallback }
);
const AdminResourcesTab = dynamic(() => import("./AdminResourcesTab"), {
  loading: AdminTabFallback,
});
const AdminUsersTab = dynamic(() => import("./AdminUsersTab"), { loading: AdminTabFallback });
const AdminAuditStorageTab = dynamic(() => import("./AdminAuditStorageTab"), {
  loading: AdminTabFallback,
});

type AdminTab =
  | "overview"
  | "analytics"
  | "events"
  | "fests"
  | "achievements"
  | "team"
  | "staff"
  | "resources"
  | "audit"
  | "users";

export default function AdminDashboardClient() {
  return (
    <AdminShell>
      <AdminDashboardInner />
    </AdminShell>
  );
}

function AdminDashboardInner() {
  const { role } = useAdminAuth();
  const {
    events,
    festSubEvents,
    projects,
    nptel,
    highlights,
    toppers,
    domainAwards,
    team,
    staff,
    resources,
    loading,
  } = useContent();

  const [rawTab, setRawTab] = useQueryParam("tab");

  const validTabs: AdminTab[] = [
    "overview",
    "analytics",
    "events",
    "fests",
    "achievements",
    "team",
    "staff",
    "resources",
    "audit",
    ...(role === "superadmin" ? (["users"] as const) : []),
  ];
  const activeTab: AdminTab =
    rawTab && validTabs.includes(rawTab as AdminTab) ? (rawTab as AdminTab) : "overview";

  const setActiveTab = useCallback(
    (tab: AdminTab) => {
      setRawTab(tab === "overview" ? null : tab);
    },
    [setRawTab]
  );

  const achievementsCount =
    projects.length + nptel.length + highlights.length + toppers.length + domainAwards.length;

  const tabs: Array<{ id: AdminTab; label: string }> = [
    { id: "overview", label: "OVERVIEW, NEWS & GALLERY" },
    { id: "events", label: `EVENTS (${events.length})` },
    { id: "fests", label: `FESTS & SUB-EVENTS (${festSubEvents.length})` },
    { id: "achievements", label: `ACHIEVEMENTS & PROJECTS (${achievementsCount})` },
    { id: "team", label: `STUDENT COMMITTEE (${team.length})` },
    { id: "staff", label: `FACULTY (${staff.length})` },
    { id: "resources", label: `RESOURCES (${resources.length})` },
    { id: "audit", label: "AUDIT & STORAGE" },
    ...(role === "superadmin" ? [{ id: "users" as const, label: "MANAGE ADMINS" }] : []),
    { id: "analytics", label: "ANALYTICS & HEALTH" },
  ];

  return (
    <>
      {/* Editorial Header & Joined Rolling Navigation Tabs */}
      <div className="pb-10 md:pb-12 border-b border-dotted border-white/[0.16]">
        <div className="font-mono text-[10.5px] font-medium uppercase tracking-[1.4px] text-[#60a5fa] mb-4 flex items-center gap-2">
          <span className="w-[5px] h-[5px] bg-[#0e76ff]" aria-hidden="true" />
          SHAIDS SYSTEM CONTROL CENTER
        </div>
        <TextReveal
          text="Institutional Admin Portal"
          as="h1"
          className="font-sans font-normal tracking-[-0.04em] leading-[0.98] text-white text-[clamp(2.25rem,5.4vw,4rem)]"
        />
        <p className="mt-4 text-[16px] md:text-[18px] text-[#b9cde6]/82 max-w-3xl leading-[1.5]">
          Manage events, flagship fests, achievements, student committee rosters, faculty
          directory, study resources, and homepage updates with live Supabase sync.
        </p>

        <nav
          aria-label="Admin sections"
          className="flex flex-wrap items-center gap-[2px] mt-8"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => setActiveTab(tab.id)}
                className="ui-button secondary allow-parent-hover shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
              >
                <span
                  className={`content btn-secondary theme-dark ${
                    active ? "!text-white !bg-[rgba(238,238,240,0.18)]" : "!text-white/80"
                  }`}
                >
                  <span className="btn-content">
                    <span className="flex items-center justify-center gap-1.5">
                      {active && (
                        <span
                          className="w-1.5 h-1.5 bg-[#0e76ff] rounded-[1px] inline-block shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span>{tab.label}</span>
                    </span>
                    <span className="flex items-center justify-center gap-1.5">
                      {active && (
                        <span
                          className="w-1.5 h-1.5 bg-[#0e76ff] rounded-[1px] inline-block shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span>{tab.label}</span>
                    </span>
                  </span>
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {loading ? (
        <div className="relative py-16 border-t border-dotted border-white/[0.16] flex items-center justify-center font-mono text-[11px] uppercase tracking-[1.2px] text-[#9aa9bc]">
          <div className="w-4 h-4 border-2 border-[#0e76ff] border-t-transparent rounded-full animate-spin mr-3" />
          Loading SHAIDS System Data...
        </div>
      ) : (
        <div className="admin-scope">
          {activeTab === "overview" && <AdminOverviewTab />}
          {activeTab === "analytics" && <AdminAnalyticsTab />}
          {activeTab === "events" && <AdminEventsTab />}
          {activeTab === "fests" && <AdminFestsTab />}
          {activeTab === "achievements" && <AdminAchievementsTab />}
          {activeTab === "team" && <AdminTeamTab />}
          {activeTab === "staff" && <AdminStaffTab />}
          {activeTab === "resources" && <AdminResourcesTab />}
          {activeTab === "audit" && <AdminAuditStorageTab />}
          {activeTab === "users" && role === "superadmin" && <AdminUsersTab />}
        </div>
      )}
    </>
  );
}
