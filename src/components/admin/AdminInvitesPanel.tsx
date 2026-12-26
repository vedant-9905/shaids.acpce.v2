"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Clock, Copy, Link2, ShieldAlert, Trash2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

interface InviteRecord {
  id: string;
  invited_email: string;
  invited_name: string | null;
  role?: "superadmin" | "admin";
  expires_at: string;
  used_at: string | null;
  created_at: string;
  created_by_email: string | null;
}

export default function AdminInvitesPanel() {
  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [tableReady, setTableReady] = useState(true);
  const [invites, setInvites] = useState<InviteRecord[]>([]);
  const [snapshotMs, setSnapshotMs] = useState(0);

  const [targetEmail, setTargetEmail] = useState("");
  const [targetName, setTargetName] = useState("");
  const [targetRole, setTargetRole] = useState<"admin" | "superadmin">("admin");
  const [expiryHours, setExpiryHours] = useState(24);
  const [creating, setCreating] = useState(false);

  const [latestInviteUrl, setLatestInviteUrl] = useState("");
  const [latestInviteEmail, setLatestInviteEmail] = useState("");
  const [latestEmailSent, setLatestEmailSent] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const getAuthHeaders = useCallback(async (): Promise<Record<string, string> | null> => {
    if (!isSupabaseConfigured || !supabase) return null;
    const { data } = await supabase.auth.getSession();
    const token = data?.session?.access_token;
    if (!token) return null;
    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  }, []);

  const fetchInvitesData = useCallback(async () => {
    const headers = await getAuthHeaders();
    if (!headers) {
      return {
        configured: false,
        tableReady: false,
        invites: [] as InviteRecord[],
        nowMs: Date.now(),
      };
    }
    const res = await fetch("/api/admin/invites", { headers, cache: "no-store" });
    const json = (await res.json()) as {
      configured?: boolean;
      tableReady?: boolean;
      invites?: InviteRecord[];
      error?: string;
    };
    if (!res.ok) {
      throw new Error(json.error || "Failed to load admin invites.");
    }
    return {
      configured: Boolean(json.configured),
      tableReady: Boolean(json.tableReady),
      invites: Array.isArray(json.invites) ? json.invites : [],
      nowMs: Date.now(),
    };
  }, [getAuthHeaders]);

  const loadInvites = useCallback(async () => {
    try {
      const data = await fetchInvitesData();
      setConfigured(data.configured);
      setTableReady(data.tableReady);
      setInvites(data.invites);
      setSnapshotMs(data.nowMs);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to reach /api/admin/invites.");
    } finally {
      setLoading(false);
    }
  }, [fetchInvitesData]);

  useEffect(() => {
    let cancelled = false;
    fetchInvitesData()
      .then((data) => {
        if (cancelled) return;
        setConfigured(data.configured);
        setTableReady(data.tableReady);
        setInvites(data.invites);
        setSnapshotMs(data.nowMs);
      })
      .catch((err) => {
        if (cancelled) return;
        toast.error(err instanceof Error ? err.message : "Unable to reach /api/admin/invites.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [fetchInvitesData]);

  const handleCreateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creating) return;

    const email = targetEmail.trim().toLowerCase();
    if (!email) {
      toast.error("Enter the email address for the new admin.");
      return;
    }

    const headers = await getAuthHeaders();
    if (!headers) {
      toast.error("Live Supabase session required.");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/admin/invites", {
        method: "POST",
        headers,
        body: JSON.stringify({
          email,
          displayName: targetName.trim(),
          role: targetRole,
          expiresInHours: expiryHours,
        }),
      });
      const json = (await res.json()) as {
        inviteUrl?: string;
        emailSent?: boolean;
        emailError?: string;
        error?: string;
      };

      if (!res.ok || !json.inviteUrl) {
        toast.error(json.error || "Could not generate invite link.");
        return;
      }

      setLatestInviteUrl(json.inviteUrl);
      setLatestInviteEmail(email);
      setLatestEmailSent(Boolean(json.emailSent));
      setTargetEmail("");
      setTargetName("");
      if (json.emailSent) {
        toast.success(`Invite emailed to ${email}.`);
      } else {
        toast.warning(
          json.emailError
            ? `Link created, email skipped: ${json.emailError}`
            : `One-time invite link created for ${email}.`
        );
      }
      void loadInvites();
    } catch {
      toast.error("Network error creating invite.");
    } finally {
      setCreating(false);
    }
  };

  const handleRevoke = async (id: string, email: string) => {
    const headers = await getAuthHeaders();
    if (!headers) return;

    try {
      const res = await fetch("/api/admin/invites", {
        method: "DELETE",
        headers,
        body: JSON.stringify({ id }),
      });
      if (!res.ok) {
        toast.error("Failed to revoke invite.");
        return;
      }
      setInvites((prev) => prev.filter((item) => item.id !== id));
      toast.success(`Revoked invite for ${email}.`);
    } catch {
      toast.error("Network error revoking invite.");
    }
  };

  const handleCopy = () => {
    if (!latestInviteUrl) return;
    void navigator.clipboard.writeText(latestInviteUrl);
    setCopiedUrl(true);
    toast.success("Invite link copied — send it privately.");
    window.setTimeout(() => setCopiedUrl(false), 2500);
  };

  return (
    <div className="space-y-6 pt-6 border-t border-[#262626]">
      <div className="card-frosted p-6 border border-white/10 space-y-5">
        <div>
          <h3 className="text-lg font-bold font-sans text-white flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-[#0e76ff]" />
            Private One-Time Admin Invites
          </h3>
          <p className="text-xs text-[#a3a3a3] mt-1 max-w-2xl">
            Issue an email-locked, single-use onboarding link sent via SMTP. The invited member sets
            their own password directly into Supabase Auth and receives their assigned role in{" "}
            <code className="font-mono text-white/80">public.admin_roles</code>.
          </p>
        </div>

        {(!configured || !tableReady) && !loading && (
          <div className="p-4 bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              {!configured
                ? "Configure SUPABASE_SERVICE_ROLE_KEY on the server to enable invites."
                : "Run the public.admin_invites SQL block from src/lib/supabase-schema.sql in Supabase."}
            </div>
          </div>
        )}

        <form onSubmit={handleCreateInvite} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end font-mono text-xs">
          <div className="md:col-span-4">
            <label htmlFor="invite-target-email" className="block text-[#a3a3a3] mb-1">
              TARGET EMAIL *
            </label>
            <input
              id="invite-target-email"
              type="email"
              required
              placeholder="member@acpce.ac.in"
              value={targetEmail}
              onChange={(e) => setTargetEmail(e.target.value)}
              className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2 focus:outline-none focus:border-[#0e76ff]"
            />
          </div>
          <div className="md:col-span-3">
            <label htmlFor="invite-target-name" className="block text-[#a3a3a3] mb-1">
              NAME (OPTIONAL)
            </label>
            <input
              id="invite-target-name"
              type="text"
              maxLength={80}
              placeholder="Full Name"
              value={targetName}
              onChange={(e) => setTargetName(e.target.value)}
              className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2 focus:outline-none focus:border-[#0e76ff]"
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="invite-target-role" className="block text-[#a3a3a3] mb-1">
              ROLE
            </label>
            <select
              id="invite-target-role"
              value={targetRole}
              onChange={(e) =>
                setTargetRole(e.target.value === "superadmin" ? "superadmin" : "admin")
              }
              className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2 focus:outline-none focus:border-[#0e76ff]"
            >
              <option value="admin">admin</option>
              <option value="superadmin">superadmin</option>
            </select>
          </div>
          <div className="md:col-span-1">
            <label htmlFor="invite-expiry" className="block text-[#a3a3a3] mb-1">
              EXPIRES
            </label>
            <select
              id="invite-expiry"
              value={expiryHours}
              onChange={(e) => setExpiryHours(Number(e.target.value))}
              className="w-full bg-[#02040a] border border-[#262626] text-white px-2 py-2 focus:outline-none focus:border-[#0e76ff]"
            >
              <option value={12}>12h</option>
              <option value={24}>24h</option>
              <option value={48}>48h</option>
              <option value={168}>7d</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={creating || !configured || !tableReady}
              className="w-full py-2 px-3 bg-[#0e76ff] hover:bg-[#0062df] disabled:opacity-50 text-white font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Link2 className="w-3.5 h-3.5" />
              {creating ? "SENDING..." : "SEND INVITE"}
            </button>
          </div>
        </form>

        {latestInviteUrl && (
          <div className="p-4 bg-[#0e76ff]/10 border border-[#0e76ff]/30 space-y-2 font-mono text-xs">
            <div className="font-bold text-white">
              {latestEmailSent
                ? `Invite emailed to ${latestInviteEmail} (backup one-time link):`
                : `One-time link ready for ${latestInviteEmail} (copy now):`}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={latestInviteUrl}
                aria-label="Generated one-time admin invite URL"
                className="flex-1 min-w-0 bg-[#02040a] border border-[#262626] text-white px-3 py-2"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="px-3.5 py-2 bg-[#0e76ff] hover:bg-[#0062df] text-white font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedUrl ? "COPIED" : "COPY"}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="card-frosted p-6 border border-white/10 space-y-4 font-mono text-xs">
        <div className="text-white font-bold flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#0e76ff]" />
          ISSUED INVITES ({invites.length})
        </div>

        {loading ? (
          <div className="text-[#a3a3a3]">LOADING INVITES...</div>
        ) : invites.length === 0 ? (
          <div className="text-[#a3a3a3]">No invite links issued yet.</div>
        ) : (
          <div className="space-y-2">
            {invites.map((inv) => {
              const isUsed = Boolean(inv.used_at);
              const isExpired =
                !isUsed && snapshotMs > 0 && new Date(inv.expires_at).getTime() <= snapshotMs;
              const statusLabel = isUsed ? "COMPLETED" : isExpired ? "EXPIRED" : "PENDING";
              const statusClass = isUsed
                ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                : isExpired
                  ? "bg-white/5 border-white/15 text-[#a3a3a3]"
                  : "bg-amber-500/15 border-amber-500/30 text-amber-300";

              return (
                <div
                  key={inv.id}
                  className="p-3.5 bg-[#080d1a] border border-[#262626] flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-white font-bold">{inv.invited_email}</span>
                      <span className={`px-2 py-0.5 border text-[10px] font-bold ${statusClass}`}>
                        {statusLabel}
                      </span>
                      {inv.role && (
                        <span className="px-2 py-0.5 border border-[#0e76ff]/30 bg-[#0e76ff]/10 text-[#0e76ff] text-[10px] uppercase">
                          {inv.role}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#a3a3a3]">
                      {inv.invited_name ? `${inv.invited_name} • ` : ""}
                      Expires {new Date(inv.expires_at).toLocaleString()}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleRevoke(inv.id, inv.invited_email)}
                    className="text-red-400 hover:underline inline-flex items-center gap-1 font-bold cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {isUsed ? "REMOVE LOG" : "REVOKE"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
