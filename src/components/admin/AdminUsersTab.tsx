"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, RefreshCw, Shield, Trash2, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { AdminModalShell, ConfirmDeleteDialog } from "./AdminMediaFields";
import AdminInvitesPanel from "./AdminInvitesPanel";
import { useAdminAuth } from "./AdminShell";

interface AdminUserRow {
  user_id: string;
  email: string;
  display_name: string | null;
  role: "superadmin" | "admin";
  created_at: string;
}

export default function AdminUsersTab() {
  const { userId: currentUserId, role: currentRole } = useAdminAuth();
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [newRole, setNewRole] = useState<"admin" | "superadmin">("admin");
  const [deleteTarget, setDeleteTarget] = useState<AdminUserRow | null>(null);

  const getToken = async (): Promise<string | null> => {
    if (!isSupabaseConfigured || !supabase) return null;
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token ?? null;
  };

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      if (!token) {
        setUsers([]);
        return;
      }
      const res = await fetch("/api/admin/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = (await res.json()) as { users?: AdminUserRow[]; error?: string };
      if (!res.ok) {
        toast.error(json.error || "Failed to load admin users.");
        return;
      }
      setUsers(json.users || []);
    } catch {
      toast.error("Unable to reach /api/admin/users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (currentRole !== "superadmin") return;
    let active = true;

    async function loadInitialUsers() {
      try {
        const token = await getToken();
        if (!token) {
          if (active) setUsers([]);
          return;
        }
        const res = await fetch("/api/admin/users", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = (await res.json()) as { users?: AdminUserRow[]; error?: string };
        if (!active) return;
        if (res.ok) {
          setUsers(json.users || []);
        } else {
          toast.error(json.error || "Failed to load admin users.");
        }
      } catch {
        if (active) toast.error("Unable to reach /api/admin/users.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadInitialUsers();
    return () => {
      active = false;
    };
  }, [currentRole]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = await getToken();
    if (!token) {
      toast.error("Live Supabase session required.");
      return;
    }

    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email, password, displayName, role: newRole }),
      });
      const json = (await res.json()) as { user?: AdminUserRow; error?: string };
      if (!res.ok) {
        toast.error(json.error || "Failed to create admin.");
        return;
      }
      toast.success(`Admin account created for ${email}.`);
      setCreateOpen(false);
      setEmail("");
      setDisplayName("");
      setPassword("");
      setNewRole("admin");
      await fetchUsers();
    } catch {
      toast.error("Failed to create admin user.");
    }
  };

  const handleToggleRole = async (target: AdminUserRow) => {
    const token = await getToken();
    if (!token) return;
    const nextRole = target.role === "superadmin" ? "admin" : "superadmin";

    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ userId: target.user_id, role: nextRole }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(json.error || "Role update failed.");
        return;
      }
      toast.success(`Updated ${target.email} to ${nextRole}.`);
      await fetchUsers();
    } catch {
      toast.error("Failed to update role.");
    }
  };

  const handleDelete = async (target: AdminUserRow) => {
    const token = await getToken();
    if (!token) return;

    try {
      const res = await fetch("/api/admin/users", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ userId: target.user_id }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(json.error || "Delete failed.");
        return;
      }
      toast.success(`Removed admin ${target.email}.`);
      await fetchUsers();
    } catch {
      toast.error("Failed to delete admin.");
    }
  };

  if (currentRole !== "superadmin") {
    return (
      <div className="card-frosted p-8 border border-white/10 font-mono text-xs text-[#a3a3a3]">
        Superadmin privileges are required to manage department administrators.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <div className="mono-small text-[#0e76ff] font-bold">
            ADMIN RBAC MANAGEMENT ({users.length})
          </div>
          <p className="text-xs font-mono text-[#a3a3a3] mt-1">
            Provision or revoke SHAIDS admins via server-verified Supabase service role.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void fetchUsers()}
            className="px-3 py-2 border border-[#262626] bg-[#080d1a] text-[#a3a3a3] hover:text-white font-mono text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> REFRESH
          </button>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="px-4 py-2 bg-[#0e76ff] hover:bg-[#0062df] text-white font-mono text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> ADD ADMIN
          </button>
        </div>
      </div>

      {loading ? (
        <div className="card-frosted p-8 border border-white/10 font-mono text-xs text-[#a3a3a3]">
          Loading authorized admins...
        </div>
      ) : users.length === 0 ? (
        <div className="card-frosted p-8 border border-white/10 font-mono text-xs text-[#a3a3a3]">
          No admin accounts found or server service role key is not configured.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {users.map((u) => {
            const isSelf = u.user_id === currentUserId;
            return (
              <div
                key={u.user_id}
                className="card-frosted p-5 border border-white/10 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-base font-bold font-sans text-white truncate">
                      {u.display_name || u.email}
                    </div>
                    <div className="text-xs font-mono text-[#a3a3a3] truncate">{u.email}</div>
                  </div>
                  <span
                    className={`mono-small px-2.5 py-0.5 text-[10px] font-bold border shrink-0 ${
                      u.role === "superadmin"
                        ? "bg-[#0e76ff]/20 border-[#0e76ff]/40 text-[#0e76ff]"
                        : "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                    }`}
                  >
                    {u.role.toUpperCase()}
                  </span>
                </div>

                <div className="pt-3 border-t border-[#262626] flex items-center justify-between gap-2 font-mono text-xs">
                  <button
                    type="button"
                    onClick={() => void handleToggleRole(u)}
                    className="text-[#0e76ff] hover:underline inline-flex items-center gap-1.5 font-bold cursor-pointer"
                  >
                    {u.role === "superadmin" ? (
                      <>
                        <UserCheck className="w-3.5 h-3.5" /> SET ADMIN
                      </>
                    ) : (
                      <>
                        <Shield className="w-3.5 h-3.5" /> PROMOTE SUPERADMIN
                      </>
                    )}
                  </button>

                  {!isSelf ? (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(u)}
                      className="text-red-400 hover:underline inline-flex items-center gap-1 font-bold cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> REVOKE
                    </button>
                  ) : (
                    <span className="text-[10px] text-[#a3a3a3]">CURRENT SESSION</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AdminModalShell
        isOpen={createOpen}
        title="Provision New Admin Account"
        onClose={() => setCreateOpen(false)}
        onSubmit={(e) => void handleCreate(e)}
        submitLabel="CREATE ADMIN"
      >
        <div>
          <label className="block text-[#a3a3a3] mb-1">DISPLAY NAME *</label>
          <input
            type="text"
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="e.g. Prof. Shilpali Bansu"
            className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-[#a3a3a3] mb-1">EMAIL ADDRESS *</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@shaids-acpce.org"
            className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[#a3a3a3] mb-1">INITIAL PASSWORD (&ge; 10 CHARS) *</label>
            <input
              type="password"
              required
              minLength={10}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-[#a3a3a3] mb-1">ROLE</label>
            <select
              value={newRole}
              onChange={(e) =>
                setNewRole(e.target.value === "superadmin" ? "superadmin" : "admin")
              }
              className="w-full bg-[#02040a] border border-[#262626] text-white px-3 py-2"
            >
              <option value="admin">admin</option>
              <option value="superadmin">superadmin</option>
            </select>
          </div>
        </div>
      </AdminModalShell>

      <ConfirmDeleteDialog
        targetLabel={deleteTarget ? `${deleteTarget.display_name || deleteTarget.email} (${deleteTarget.email})` : null}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (deleteTarget) await handleDelete(deleteTarget);
        }}
      />

      <AdminInvitesPanel />
    </div>
  );
}
