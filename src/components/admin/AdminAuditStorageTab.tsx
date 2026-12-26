"use client";

import { useCallback, useEffect, useState } from "react";
import { Activity, HardDrive, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import AdminMfaCard from "./AdminMfaCard";
import { useAdminAuth } from "./AdminShell";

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
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div className="mono-small text-[#0e76ff] font-bold flex items-center gap-2">
            <Activity className="w-4 h-4" /> RECENT CONTENT &amp; ADMIN AUDIT LOGS ({logs.length})
          </div>
          <button
            type="button"
            onClick={() => void fetchLogs()}
            className="px-3 py-1.5 border border-[#262626] bg-[#080d1a] text-[#a3a3a3] hover:text-white font-mono text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> REFRESH
          </button>
        </div>

        {loadingLogs ? (
          <div className="card-frosted p-6 border border-white/10 font-mono text-xs text-[#a3a3a3]">
            Loading audit trail...
          </div>
        ) : logs.length === 0 ? (
          <div className="card-frosted p-6 border border-white/10 font-mono text-xs text-[#a3a3a3]">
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
        <section className="card-frosted p-6 border border-white/10 space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-4">
            <div>
              <div className="mono-small text-[#0e76ff] font-bold flex items-center gap-2">
                <HardDrive className="w-4 h-4" /> STORAGE ORPHAN AUDITOR (SHAIDS-ASSETS)
              </div>
              <p className="text-xs font-mono text-[#a3a3a3] mt-1">
                Scans uploads/ &amp; brochures/ older than 24h not referenced by any table.
              </p>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs">
              <button
                type="button"
                disabled={scanning}
                onClick={() => void handleScanOrphans()}
                className="px-4 py-2 border border-[#0e76ff]/40 bg-[#080d1a] text-[#0e76ff] hover:bg-[#0e76ff] hover:text-white font-bold cursor-pointer disabled:opacity-50"
              >
                {scanning ? "SCANNING..." : "DRY-RUN SCAN"}
              </button>
              {orphans.length > 0 && (
                <button
                  type="button"
                  disabled={cleaning}
                  onClick={() => void handleCleanOrphans()}
                  className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {cleaning ? "REMOVING..." : `PURGE ${orphans.length} ORPHANS`}
                </button>
              )}
            </div>
          </div>

          {scanMeta && (
            <div className="text-xs font-mono text-[#a3a3a3] border-t border-[#262626] pt-3">
              Objects scanned: <span className="text-white font-bold">{scanMeta.totalScanned}</span>{" "}
              &bull; Referenced URLs:{" "}
              <span className="text-white font-bold">{scanMeta.referencedCount}</span> &bull;
              Orphans (&gt;24h):{" "}
              <span className="text-amber-300 font-bold">{orphans.length}</span>
            </div>
          )}

          {orphans.length > 0 && (
            <ul className="space-y-1.5 max-h-60 overflow-y-auto font-mono text-[11px] text-[#a3a3a3] bg-[#02040a] border border-[#262626] p-3">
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
