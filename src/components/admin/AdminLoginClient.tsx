"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, KeyRound, Lock, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { clearAuthStorage, isSupabaseConfigured, supabase } from "@/lib/supabase";
import { isValidEmail } from "@/lib/utils";
import TurnstileWidget, { TURNSTILE_SITE_KEY } from "@/components/TurnstileWidget";

const ADMIN_SESSION_KEY = "shaids_admin_session";
const IS_PRODUCTION = process.env.NODE_ENV === "production";

export default function AdminLoginClient() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [mfaFactorId, setMfaFactorId] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);

  // Visiting /admin/login always resets auth state cleanly (ephemeral session policy).
  useEffect(() => {
    clearAuthStorage();
    if (isSupabaseConfigured && supabase) {
      void supabase.auth.signOut({ scope: "local" }).catch(() => {});
    }
  }, []);

  const registerFailedAttempt = (customMessage?: string) => {
    const nextCount = failedAttempts + 1;
    setFailedAttempts(nextCount);
    if (nextCount >= 5) {
      const penaltyMs = Math.min(120_000, 15_000 * 2 ** (nextCount - 5));
      setLockedUntil(Date.now() + penaltyMs);
      toast.error(
        `Too many failed attempts. Please wait ${Math.ceil(penaltyMs / 1000)}s before retrying.`
      );
    } else {
      toast.error(customMessage || "Invalid admin credentials.");
    }
  };

  const finalizeSupabaseLogin = async (userId: string, trimmedEmail: string) => {
    if (!supabase) return;
    const { data: roleRow } = await supabase
      .from("admin_roles")
      .select("role, display_name")
      .eq("user_id", userId)
      .maybeSingle();

    if (!roleRow || (roleRow.role !== "superadmin" && roleRow.role !== "admin")) {
      clearAuthStorage();
      await supabase.auth.signOut({ scope: "global" }).catch(() => {});
      toast.error("Account is not registered in public.admin_roles.");
      return;
    }

    setFailedAttempts(0);
    setLockedUntil(0);
    setMfaFactorId(null);
    setMfaCode("");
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
  };

  const handleMfaVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || !mfaFactorId || !supabase) return;

    const remainingMs = lockedUntil - Date.now();
    if (remainingMs > 0) {
      toast.error(`Too many attempts. Try again in ${Math.ceil(remainingMs / 1000)}s.`);
      return;
    }

    const sanitizedCode = mfaCode.replace(/\s+/g, "");
    if (!/^\d{6}$/.test(sanitizedCode)) {
      toast.error("Enter the 6-digit code from your authenticator app.");
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.auth.mfa.challengeAndVerify({
        factorId: mfaFactorId,
        code: sanitizedCode,
      });
      if (error) {
        registerFailedAttempt("Invalid verification code.");
        return;
      }

      const { data: userRes } = await supabase.auth.getUser();
      if (!userRes?.user) {
        registerFailedAttempt("Could not verify authenticated session.");
        return;
      }

      await finalizeSupabaseLogin(userRes.user.id, email.trim().toLowerCase());
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const remainingMs = lockedUntil - Date.now();
    if (remainingMs > 0) {
      toast.error(`Too many attempts. Try again in ${Math.ceil(remainingMs / 1000)}s.`);
      return;
    }

    const trimmedEmail = email.trim().toLowerCase();
    if (!isValidEmail(trimmedEmail)) {
      toast.error("Please enter a valid admin email address.");
      return;
    }

    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      toast.error("Please complete the human verification challenge.");
      return;
    }

    setSubmitting(true);
    try {
      if (TURNSTILE_SITE_KEY) {
        const verifyRes = await fetch("/api/auth/verify-turnstile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: turnstileToken }),
        });
        const verifyJson = (await verifyRes.json()) as { ok?: boolean; error?: string };
        if (!verifyRes.ok || !verifyJson.ok) {
          setTurnstileResetKey((prev) => prev + 1);
          toast.error(verifyJson.error || "Human verification failed. Please retry.");
          return;
        }
      }

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (error || !data.session || !data.user) {
          setTurnstileResetKey((prev) => prev + 1);
          registerFailedAttempt(error?.message || "Invalid admin credentials.");
          return;
        }

        const { data: aal } = await supabase.auth.mfa
          .getAuthenticatorAssuranceLevel()
          .catch(() => ({ data: null }));

        if (aal?.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
          const { data: factors } = await supabase.auth.mfa
            .listFactors()
            .catch(() => ({ data: null }));
          const verifiedTotp = factors?.totp?.find((f) => f.status === "verified");
          if (verifiedTotp) {
            setMfaFactorId(verifiedTotp.id);
            toast.info("Enter your 2FA authenticator code to continue.");
            return;
          }
          clearAuthStorage();
          void supabase.auth.signOut({ scope: "global" }).catch(() => {});
          toast.error("Two-factor authentication could not be verified.");
          return;
        }

        await finalizeSupabaseLogin(data.user.id, trimmedEmail);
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
      className="w-full min-h-dvh bg-[#02040a] text-white pt-[max(7rem,calc(env(safe-area-inset-top)+5.5rem))] pb-24 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] flex items-center justify-center"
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

        {mfaFactorId ? (
          <form onSubmit={handleMfaVerify} className="space-y-4 font-mono text-xs">
            <div>
              <label htmlFor="admin-mfa-code" className="block text-[#a3a3a3] mb-1.5">
                2FA AUTHENTICATOR CODE
              </label>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a3a3a3]" />
                <input
                  id="admin-mfa-code"
                  type="text"
                  inputMode="numeric"
                  pattern="\d{6}"
                  maxLength={6}
                  required
                  autoComplete="one-time-code"
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  placeholder="000000"
                  className="w-full bg-[#080d1a] border border-[#262626] text-white pl-10 pr-3.5 py-2.5 tracking-[0.25em] focus:outline-none focus:border-[#0e76ff]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-[#0e76ff] hover:bg-[#0062df] disabled:opacity-60 text-white font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              {submitting ? "VERIFYING CODE..." : "VERIFY & SIGN IN"}
            </button>

            <button
              type="button"
              onClick={() => {
                setMfaFactorId(null);
                setMfaCode("");
                clearAuthStorage();
                if (supabase) void supabase.auth.signOut({ scope: "local" }).catch(() => {});
              }}
              className="w-full py-2 text-[#a3a3a3] hover:text-white transition-colors cursor-pointer"
            >
              CANCEL &amp; USE ANOTHER ACCOUNT
            </button>
          </form>
        ) : (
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
                placeholder="admin@acpce.ac.in"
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

            <TurnstileWidget
              resetKey={turnstileResetKey}
              onTokenChange={setTurnstileToken}
            />

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-[#0e76ff] hover:bg-[#0062df] disabled:opacity-60 text-white font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              {submitting ? "VERIFYING..." : "SIGN IN TO ADMIN PORTAL"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
