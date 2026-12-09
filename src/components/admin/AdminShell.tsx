"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Clock, Database, ExternalLink, HardDrive, LogOut, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useContent } from "@/context/content-context";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

const ADMIN_SESSION_KEY = "shaids_admin_session";
const INACTIVITY_TIMEOUT_MS = 3 * 60 * 1000;
const SESSION_CHECK_TIMEOUT_MS = 3000;

export interface AdminAuthState {
  userId: string;
  email: string;
  displayName: string;
  role: "superadmin" | "admin";
}

const AdminAuthContext = createContext<AdminAuthState>({
  userId: "",
  email: "",
  displayName: "Admin",
  role: "admin",
});

export function useAdminAuth(): AdminAuthState {
  return useContext(AdminAuthContext);
}

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { setPollingEnabled } = useContent();
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [authState, setAuthState] = useState<AdminAuthState>({
    userId: "",
    email: "",
    displayName: "Admin",
    role: "admin",
  });

  const performSignOut = useCallback(
    async (reason?: string, isError = false) => {
      if (isSupabaseConfigured && supabase) {
        try {
          await supabase.auth.signOut();
        } catch {
          // Continue clearing local state
        }
      }
      if (typeof window !== "undefined") {
        window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
      }
      setAuthenticated(false);
      if (reason) {
        if (isError) toast.error(reason);
        else toast.warning(reason);
      }
      router.replace("/admin/login");
    },
    [router]
  );

  useEffect(() => {
    setPollingEnabled(true);
    return () => setPollingEnabled(false);
  }, [setPollingEnabled]);

  useEffect(() => {
    let active = true;

    async function verifySession() {
      if (isSupabaseConfigured && supabase) {
        try {
          const timeoutPromise = new Promise<{ data: { user: null }; error: Error }>((resolve) => {
            window.setTimeout(
              () => resolve({ data: { user: null }, error: new Error("Session timeout") }),
              SESSION_CHECK_TIMEOUT_MS
            );
          });
          const result = await Promise.race([supabase.auth.getUser(), timeoutPromise]);
          if (!active) return;

          const user = result.data.user;
          if (!user) {
            window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
            setAuthenticated(false);
            router.replace("/admin/login");
            return;
          }

          const { data: roleRow } = await supabase
            .from("admin_roles")
            .select("role, display_name, email")
            .eq("user_id", user.id)
            .maybeSingle();

          if (!active) return;

          if (!roleRow || (roleRow.role !== "superadmin" && roleRow.role !== "admin")) {
            await performSignOut("Account is not authorized in public.admin_roles.", true);
            return;
          }

          setAuthState({
            userId: user.id,
            email: user.email || roleRow.email || "",
            displayName: roleRow.display_name || user.email || "Admin",
            role: roleRow.role,
          });
          setAuthenticated(true);
        } catch {
          if (!active) return;
          window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
          setAuthenticated(false);
          router.replace("/admin/login");
        }
      } else if (process.env.NODE_ENV !== "production" && typeof window !== "undefined") {
        try {
          const raw = window.sessionStorage.getItem(ADMIN_SESSION_KEY);
          const parsed = raw
            ? (JSON.parse(raw) as { authenticated?: boolean; email?: string })
            : null;
          if (parsed?.authenticated) {
            setAuthState({
              userId: "demo-local",
              email: parsed.email || "demo@shaids-acpce.org",
              displayName: parsed.email || "Local Demo",
              role: "admin",
            });
            setAuthenticated(true);
          } else {
            setAuthenticated(false);
            router.replace("/admin/login");
          }
        } catch {
          setAuthenticated(false);
          router.replace("/admin/login");
        }
      } else {
        setAuthenticated(false);
        router.replace("/admin/login");
      }
    }

    void verifySession();

    let authUnsubscribe: (() => void) | undefined;
    if (isSupabaseConfigured && supabase) {
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!active) return;
        if (!session) {
          window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
          setAuthenticated(false);
          router.replace("/admin/login");
        } else {
          void verifySession();
        }
      });
      authUnsubscribe = () => data.subscription.unsubscribe();
    }

    return () => {
      active = false;
      authUnsubscribe?.();
    };
  }, [performSignOut, router]);

  useEffect(() => {
    if (authenticated !== true) return;

    let timerId = window.setTimeout(() => {
      void performSignOut("Signed out after 3 minutes of inactivity.");
    }, INACTIVITY_TIMEOUT_MS);

    const resetTimer = () => {
      window.clearTimeout(timerId);
      timerId = window.setTimeout(() => {
        void performSignOut("Signed out after 3 minutes of inactivity.");
      }, INACTIVITY_TIMEOUT_MS);
    };

    const events: Array<keyof WindowEventMap> = [
      "mousemove",
      "keydown",
      "mousedown",
      "touchstart",
      "scroll",
    ];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));

    return () => {
      window.clearTimeout(timerId);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [authenticated, performSignOut]);

  if (authenticated !== true) {
    return (
      <div
        className="w-full min-h-screen bg-[#02040a] text-white flex items-center justify-center font-mono text-xs"
        data-theme="dark"
      >
        <div className="w-5 h-5 border-2 border-[#0e76ff] border-t-transparent rounded-full animate-spin mr-3" />
        Verifying Admin Authorization...
      </div>
    );
  }

  return (
    <AdminAuthContext.Provider value={authState}>
      <div
        className="w-full min-h-screen bg-[#02040a] text-white pt-28 pb-24 px-4 md:px-8"
        data-theme="dark"
      >
        <div className="layout-block max-w-7xl mx-auto space-y-8">
          {/* Admin Status Control Bar */}
          <div className="card-frosted p-4 border border-white/10 flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`px-3 py-1 border inline-flex items-center gap-1.5 font-bold ${
                  isSupabaseConfigured
                    ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                    : "bg-amber-500/15 border-amber-500/30 text-amber-300"
                }`}
              >
                {isSupabaseConfigured ? (
                  <>
                    <Database className="w-3.5 h-3.5" /> Connected to Supabase DB
                  </>
                ) : (
                  <>
                    <HardDrive className="w-3.5 h-3.5" /> Local Storage Mode
                  </>
                )}
              </span>

              <span className="px-3 py-1 border border-[#0e76ff]/30 bg-[#0e76ff]/15 text-[#0e76ff] inline-flex items-center gap-1.5 font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                {authState.role.toUpperCase()} &bull; {authState.displayName}
              </span>

              <span className="px-3 py-1 border border-[#262626] bg-[#080d1a] text-[#a3a3a3] inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#0e76ff]" /> Auto logout: 3m inactivity
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-1.5 border border-[#262626] bg-[#080d1a] text-white hover:border-[#0e76ff] inline-flex items-center gap-1.5 transition-colors"
              >
                View Live Site <ExternalLink className="w-3.5 h-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => void performSignOut()}
                className="px-3.5 py-1.5 border border-red-500/40 bg-red-500/10 text-red-400 hover:bg-red-500/20 inline-flex items-center gap-1.5 font-bold cursor-pointer transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>
          </div>

          {children}
        </div>
      </div>
    </AdminAuthContext.Provider>
  );
}
