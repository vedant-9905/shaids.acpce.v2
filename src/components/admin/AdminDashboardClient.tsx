"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import TextReveal from "@/components/TextReveal";
import { useContent } from "@/context/content-context";
import AdminShell, { useAdminAuth } from "./AdminShell";
import AdminOverviewTab from "./AdminOverviewTab";

function AdminTabFallback() {
  return (
    <div className="card-frosted p-10 border border-white/10 flex items-center justify-center font-mono text-xs text-[#a3a3a3]">
      <div className="w-4 h-4 border-2 border-[#0e76ff] border-t-transparent rounded-full animate-spin mr-3" />
      LOADING MODULE...
    </div>
  );
}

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

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");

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
  ];

  return (
    <>
      {/* Header & Navigation Tabs */}
      <div className="mb-8 border-b border-[#262626] pb-8">
        <div className="mono-small text-[#0e76ff] font-bold mb-3 flex items-center gap-2">
          <span className="w-2 h-2 bg-[#0e76ff] animate-ping" />
          SHAIDS SYSTEM CONTROL CENTER
        </div>
        <TextReveal
          text="Institutional Admin Portal"
          as="h1"
          className="text-4xl md:text-6xl font-bold tracking-tighter leading-none mb-4 font-sans"
        />
        <p className="body-large text-[#a3a3a3] max-w-3xl font-medium leading-relaxed">
          Manage events, flagship fests, achievements, student committee rosters, faculty
          directory, and study resources with real-time Supabase synchronization.
        </p>

        <div className="flex flex-wrap gap-2 mt-8 pt-4 border-t border-white/10 font-mono text-xs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 border transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? "bg-[#0e76ff] border-[#0e76ff] text-white font-bold"
                  : "bg-[#080d1a] border-[#262626] text-[#a3a3a3] hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="card-frosted p-12 border border-white/10 flex items-center justify-center font-mono text-xs text-[#a3a3a3]">
          <div className="w-5 h-5 border-2 border-[#0e76ff] border-t-transparent rounded-full animate-spin mr-3" />
          LOADING SHAIDS SYSTEM DATA...
        </div>
      ) : (
        <>
          {activeTab === "overview" && <AdminOverviewTab />}
          {activeTab === "events" && <AdminEventsTab />}
          {activeTab === "fests" && <AdminFestsTab />}
          {activeTab === "achievements" && <AdminAchievementsTab />}
          {activeTab === "team" && <AdminTeamTab />}
          {activeTab === "staff" && <AdminStaffTab />}
          {activeTab === "resources" && <AdminResourcesTab />}
          {activeTab === "audit" && <AdminAuditStorageTab />}
          {activeTab === "users" && role === "superadmin" && <AdminUsersTab />}
        </>
      )}
    </>
  );
}
