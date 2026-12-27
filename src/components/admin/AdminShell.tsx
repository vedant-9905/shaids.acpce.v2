"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Clock, Database, ExternalLink, HardDrive, LogOut, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useContent } from "@/context/content-context";
import { clearAuthStorage, isSupabaseConfigured, supabase } from "@/lib/supabase";

const ADMIN_SESSION_KEY = "shaids_admin_session";
const INACTIVITY_TIMEOUT_MS = 3 * 60 * 1000;
const SESSION_CHECK_TIMEOUT_MS = 5000;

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
  const hasVerifiedRef = useRef(false);
  const loggedOutRef = useRef(false);
  const [authState, setAuthState] = useState<AdminAuthState>({
    userId: "",
    email: "",
    displayName: "Admin",
    role: "admin",
  });

  const revokeSessionNow = useCallback(() => {
    if (loggedOutRef.current) return;
    loggedOutRef.current = true;
    clearAuthStorage();
    if (isSupabaseConfigured && supabase) {
      void supabase.auth.signOut({ scope: "global" }).catch(() => {});
    }
  }, []);

  const performSignOut = useCallback(
    async (reason?: string, isError = false) => {
      revokeSessionNow();
      setAuthenticated(false);
      if (reason) {
        if (isError) toast.error(reason);
        else toast.warning(reason);
      }
      router.replace("/admin/login");
    },
    [revokeSessionNow, router]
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
          const [{ data: sessionData }, result, { data: aalData }] = await Promise.all([
            supabase.auth.getSession().catch(() => ({ data: { session: null } })),
            Promise.race([supabase.auth.getUser(), timeoutPromise]),
            supabase.auth.mfa.getAuthenticatorAssuranceLevel().catch(() => ({ data: null })),
          ]);
          if (!active) return;

          const expiresAtMs = (sessionData?.session?.expires_at ?? 0) * 1000;
          const isTokenFresh = expiresAtMs > Date.now();
          const isMfaSatisfied =
            !aalData || aalData.nextLevel !== "aal2" || aalData.currentLevel === "aal2";
          const user = result.data.user;

          if (!isTokenFresh || !isMfaSatisfied || !user) {
            clearAuthStorage();
            void supabase.auth.signOut({ scope: "global" }).catch(() => {});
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

          hasVerifiedRef.current = true;
          loggedOutRef.current = false;
          setAuthState({
            userId: user.id,
            email: user.email || roleRow.email || "",
            displayName: roleRow.display_name || user.email || "Admin",
            role: roleRow.role,
          });
          setAuthenticated(true);
        } catch {
          if (!active) return;
          clearAuthStorage();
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
            hasVerifiedRef.current = true;
            loggedOutRef.current = false;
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
          clearAuthStorage();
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
          clearAuthStorage();
          setAuthenticated(false);
          router.replace("/admin/login");
        } else {
          void verifySession();
        }
      });
      authUnsubscribe = () => data.subscription.unsubscribe();
    }

    // Immediate logout on closing tab / reloading / leaving domain
    const handlePageHide = () => {
      if (hasVerifiedRef.current) {
        revokeSessionNow();
      }
    };
    window.addEventListener("pagehide", handlePageHide);

    return () => {
      active = false;
      window.removeEventListener("pagehide", handlePageHide);
      authUnsubscribe?.();
      // Immediate logout on in-app navigation away from /admin
      if (
        hasVerifiedRef.current &&
        typeof window !== "undefined" &&
        !window.location.pathname.startsWith("/admin")
      ) {
        revokeSessionNow();
      }
    };
  }, [performSignOut, revokeSessionNow, router]);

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
        className="w-full min-h-dvh bg-[#02040a] text-white flex items-center justify-center font-mono text-xs"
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
        className="w-full min-h-dvh bg-[#02040a] text-white pt-[max(6.5rem,calc(env(safe-area-inset-top)+5rem))] md:pt-28 pb-24 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-8"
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
