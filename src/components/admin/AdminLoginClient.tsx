"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

const ADMIN_SESSION_KEY = "shaids_admin_session";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const IS_PRODUCTION = process.env.NODE_ENV === "production";

export default function AdminLoginClient() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    async function checkExistingSession() {
      if (isSupabaseConfigured && supabase) {
        try {
          const { data } = await supabase.auth.getSession();
          if (active && data.session) {
            router.replace("/admin");
          }
        } catch {
          // Stay on login form if session lookup fails
        }
      } else if (typeof window !== "undefined") {
        try {
          const raw = window.sessionStorage.getItem(ADMIN_SESSION_KEY);
          if (raw && JSON.parse(raw)?.authenticated) {
            router.replace("/admin");
          }
        } catch {
          // Ignore malformed demo session
        }
      }
    }
    void checkExistingSession();
    return () => {
      active = false;
    };
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!EMAIL_RE.test(trimmedEmail)) {
      toast.error("Please enter a valid admin email address.");
      return;
    }

    setSubmitting(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (error || !data.session || !data.user) {
          toast.error(error?.message || "Invalid admin credentials.");
          return;
        }

        const { data: roleRow } = await supabase
          .from("admin_roles")
          .select("role, display_name")
          .eq("user_id", data.user.id)
          .maybeSingle();

        if (!roleRow || (roleRow.role !== "superadmin" && roleRow.role !== "admin")) {
          await supabase.auth.signOut();
          toast.error("Account is not registered in public.admin_roles.");
          return;
        }

        window.sessionStorage.setItem(
          ADMIN_SESSION_KEY,
          JSON.stringify({
            email: trimmedEmail,
            authenticated: true,
            role: roleRow.role,
            displayName: roleRow.display_name || trimmedEmail,
          })
        );
        toast.success(`Signed in as ${roleRow.role.toUpperCase()}.`);
        router.replace("/admin");
        return;
      }

      if (IS_PRODUCTION) {
        toast.error("Live Supabase configuration is required in production.");
        return;
      }

      if (password.length < 4) {
        toast.error("Demo password must be at least 4 characters.");
        return;
      }

      window.sessionStorage.setItem(
        ADMIN_SESSION_KEY,
        JSON.stringify({ email: trimmedEmail, authenticated: true, role: "admin" })
      );
      toast.success("Signed in under Local Demo Mode.");
      router.replace("/admin");
    } catch {
      toast.error(
        isSupabaseConfigured
          ? "Authentication service is temporarily unavailable. Please try again."
          : "Sign-in failed."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="w-full min-h-screen bg-[#02040a] text-white pt-32 pb-24 px-4 flex items-center justify-center"
      data-theme="dark"
    >
      <div className="card-frosted max-w-md w-full p-8 border border-white/10 has-pin has-pin--light space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-xs text-[#a3a3a3] hover:text-[#0e76ff] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> BACK TO SITE
        </Link>

        <div className="space-y-2 border-b border-[#262626] pb-4">
          <div className="mono-small text-[#0e76ff] font-bold flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" /> SHAIDS ADMIN PORTAL
          </div>
          <h1 className="text-3xl font-bold font-sans tracking-tight">Administrator Sign In</h1>
          <p className="text-xs text-[#a3a3a3]">
            Sign in with authorized department credentials to manage SHAIDS content.
          </p>
        </div>

        {!isSupabaseConfigured && !IS_PRODUCTION && (
          <div className="p-3 bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">Local Demo Mode Active</div>
              <div className="text-[11px] opacity-90">
                Supabase is unconfigured. Any valid email + password (&ge; 4 chars) opens a local
                session; database writes remain disabled.
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
          <div>
            <label htmlFor="admin-email" className="block text-[#a3a3a3] mb-1.5">
              ADMIN EMAIL
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@shaids-acpce.org"
              className="w-full bg-[#080d1a] border border-[#262626] text-white px-3.5 py-2.5 focus:outline-none focus:border-[#0e76ff]"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-[#a3a3a3] mb-1.5">
              PASSWORD
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-[#080d1a] border border-[#262626] text-white px-3.5 py-2.5 focus:outline-none focus:border-[#0e76ff]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-[#0e76ff] hover:bg-[#0062df] disabled:opacity-60 text-white font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            {submitting ? "VERIFYING..." : "SIGN IN TO ADMIN PORTAL"}
          </button>
        </form>
      </div>
    </div>
  );
}
