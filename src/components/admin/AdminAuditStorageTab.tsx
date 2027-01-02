"use client";

import { useCallback, useEffect, useState } from "react";
import { HardDrive, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import AdminMfaCard from "./AdminMfaCard";
import { useAdminAuth } from "./AdminShell";
import { AdminActionButton, AdminSectionHeader } from "./AdminUi";

interface AuditLogRow {
  id: string;
  actor_email: string;
  actor_name: string | null;
  action: string;
  table_name: string;
  summary: string;
  created_at: string;
}

interface OrphanFile {
  path: string;
  createdAt: string | null;
  size: number | null;
}

export default function AdminAuditStorageTab() {
  const { role } = useAdminAuth();
  const [logs, setLogs] = useState<AuditLogRow[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [orphans, setOrphans] = useState<OrphanFile[]>([]);
  const [scanMeta, setScanMeta] = useState<{ totalScanned: number; referencedCount: number } | null>(
    null
  );
  const [scanning, setScanning] = useState(false);
  const [cleaning, setCleaning] = useState(false);

  const getToken = async (): Promise<string | null> => {
    if (!isSupabaseConfigured || !supabase) return null;
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token ?? null;
  };

  const fetchLogs = useCallback(async () => {
    setLoadingLogs(true);
    try {
      const token = await getToken();
      if (!token) {
        setLogs([]);
        return;
      }
      const res = await fetch("/api/admin/audit-logs?limit=40", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = (await res.json()) as { logs?: AuditLogRow[] };
      if (res.ok) {
        setLogs(json.logs || []);
      }
    } catch {
      // Ignore offline/unconfigured fetch error
    } finally {
      setLoadingLogs(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function loadInitialLogs() {
      try {
        const token = await getToken();
        if (!token) {
          if (active) setLogs([]);
          return;
        }
        const res = await fetch("/api/admin/audit-logs?limit=40", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = (await res.json()) as { logs?: AuditLogRow[] };
        if (active && res.ok) {
          setLogs(json.logs || []);
        }
      } catch {
        // Ignore offline/unconfigured fetch error
      } finally {
        if (active) setLoadingLogs(false);
      }
    }

    void loadInitialLogs();
    return () => {
      active = false;
    };
  }, []);

  const handleScanOrphans = async () => {
    const token = await getToken();
    if (!token) {
      toast.error("Live Supabase session required.");
      return;
    }
    setScanning(true);
    try {
      const res = await fetch("/api/admin/storage-orphans", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = (await res.json()) as {
        orphans?: OrphanFile[];
        totalScanned?: number;
        referencedCount?: number;
        error?: string;
      };
      if (!res.ok) {
        toast.error(json.error || "Orphan scan failed.");
        return;
      }
      setOrphans(json.orphans || []);
      setScanMeta({
        totalScanned: json.totalScanned || 0,
        referencedCount: json.referencedCount || 0,
      });
      toast.success(`Scanned ${json.totalScanned || 0} objects; found ${json.orphans?.length || 0} orphans.`);
    } catch {
      toast.error("Failed to run storage orphan scan.");
    } finally {
      setScanning(false);
    }
  };

  const handleCleanOrphans = async () => {
    if (orphans.length === 0) return;
    const token = await getToken();
    if (!token) return;

    setCleaning(true);
    try {
      const res = await fetch("/api/admin/storage-orphans", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ paths: orphans.map((o) => o.path) }),
      });
      const json = (await res.json()) as { removed?: string[]; error?: string };
      if (!res.ok) {
        toast.error(json.error || "Cleanup failed.");
        return;
      }
      toast.success(`Removed ${json.removed?.length || 0} orphaned file(s).`);
      setOrphans([]);
      await fetchLogs();
    } catch {
      toast.error("Storage cleanup failed.");
    } finally {
      setCleaning(false);
    }
  };

  return (
    <div className="space-y-10">
      <AdminMfaCard />

      {/* Audit Log Stream */}
      <section className="space-y-4">
        <AdminSectionHeader
          title="Content & Admin Audit Logs"
          count={logs.length}
          description="Recent admin mutations and account activity recorded in audit_logs."
          actions={
            <AdminActionButton
              label="REFRESH"
              variant="secondary"
              icon={<RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />}
              onClick={() => void fetchLogs()}
            />
          }
        />

        {loadingLogs ? (
          <div className="card-frosted p-6 border border-white/10 font-sans text-[14px] text-[#dce8f8]/78">
            Loading audit trail...
          </div>
        ) : logs.length === 0 ? (
          <div className="card-frosted p-6 border border-white/10 font-sans text-[14px] text-[#dce8f8]/78">
            No audit entries recorded yet (or Supabase service role is unconfigured).
          </div>
        ) : (
          <div className="card-frosted border border-white/10 divide-y divide-[#262626]">
            {logs.map((log) => (
              <div
                key={log.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono text-xs"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 bg-[#0e76ff]/20 border border-[#0e76ff]/30 text-[#0e76ff] text-[10px] font-bold">
                      {log.action}
                    </span>
                    <span className="text-[#a3a3a3] text-[10px] uppercase">{log.table_name}</span>
                    <span className="text-white font-sans font-semibold">{log.summary}</span>
                  </div>
                  <div className="text-[11px] text-[#a3a3a3]">
                    By {log.actor_name || log.actor_email} ({log.actor_email})
                  </div>
                </div>
                <div className="text-[11px] text-[#a3a3a3] shrink-0">
                  {new Date(log.created_at).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Superadmin Storage Orphan Sweeper */}
      {role === "superadmin" && (
        <section className="admin-panel p-6 md:p-8 space-y-5">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 w-[6px] h-[6px] bg-[#0e76ff]"
          />
          <AdminSectionHeader
            title="Storage Orphan Auditor"
            description="Scans shaids-assets uploads/ & brochures/ older than 24h not referenced by any table."
            actions={
              <>
                <AdminActionButton
                  label={scanning ? "SCANNING..." : "DRY-RUN SCAN"}
                  variant="secondary"
                  disabled={scanning}
                  icon={<HardDrive className="w-3.5 h-3.5" aria-hidden="true" />}
                  onClick={() => void handleScanOrphans()}
                />
                {orphans.length > 0 && (
                  <button
                    type="button"
                    disabled={cleaning}
                    onClick={() => void handleCleanOrphans()}
                    className="px-4 py-2 h-[34px] bg-red-600 hover:bg-red-500 text-white font-mono text-[11px] uppercase tracking-[1.1px] font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {cleaning ? "REMOVING..." : `PURGE ${orphans.length} ORPHANS`}
                  </button>
                )}
              </>
            }
          />

          {scanMeta && (
            <div className="text-[13px] font-sans text-[#dce8f8]/80 border-t border-dotted border-white/[0.16] pt-3">
              Objects scanned: <span className="text-white font-bold">{scanMeta.totalScanned}</span>{" "}
              &bull; Referenced URLs:{" "}
              <span className="text-white font-bold">{scanMeta.referencedCount}</span> &bull;
              Orphans (&gt;24h):{" "}
              <span className="text-amber-300 font-bold">{orphans.length}</span>
            </div>
          )}

          {orphans.length > 0 && (
            <ul
              data-lenis-prevent
              className="space-y-1.5 max-h-60 overflow-y-auto overscroll-contain modal-scroll font-mono text-[11px] text-[#9aa9bc] bg-[#020612]/90 border border-white/[0.14] p-3"
            >
              {orphans.map((o) => (
                <li key={o.path} className="flex justify-between gap-4">
                  <span className="truncate text-white">{o.path}</span>
                  <span className="shrink-0">
                    {o.size ? `${Math.round(o.size / 1024)} KB` : "—"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
