"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, Eye, EyeOff, KeyRound, Lock, Mail, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import TextReveal from "@/components/TextReveal";
import CopyReveal from "@/components/CopyReveal";
import { clearAuthStorage, isSupabaseConfigured, supabase } from "@/lib/supabase";
import { isValidEmail } from "@/lib/utils";
import TurnstileWidget, { TURNSTILE_SITE_KEY } from "@/components/TurnstileWidget";

const ADMIN_SESSION_KEY = "shaids_admin_session";
const IS_PRODUCTION = process.env.NODE_ENV === "production";

export default function AdminLoginClient() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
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
      className="relative w-full min-h-dvh overflow-x-clip bg-[#020612] text-white pt-[max(5.5rem,calc(env(safe-area-inset-top)+4.25rem))] md:pt-[96px] pb-16 md:pb-24 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-7 flex items-start"
      data-theme="dark"
    >
      {/* Bespoke Atmospheric Cobalt & Sapphire Backdrop (Seamless #0a234e Footer Seam) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, #01040c 0%, #041028 28%, #071e46 62%, #0a234e 100%)",
          }}
        />
        {/* Sweeping Sapphire Bloom Framing Right Sign-In Panel */}
        <div
          className="absolute -top-24 -right-24 w-[68vw] max-w-[980px] h-[680px] rounded-full blur-[120px] opacity-85"
          style={{
            background:
              "radial-gradient(circle, rgba(28, 102, 214, 0.56) 0%, rgba(15, 62, 142, 0.34) 44%, transparent 74%)",
          }}
        />
        {/* Secondary Deep Royal Cobalt Wash Behind Editorial Heading */}
        <div
          className="absolute top-[10%] -left-32 w-[56vw] max-w-[780px] h-[520px] rounded-full blur-[130px] opacity-75"
          style={{
            background:
              "radial-gradient(circle, rgba(18, 76, 168, 0.44) 0%, rgba(8, 36, 88, 0.22) 50%, transparent 78%)",
          }}
        />
        {/* Lower Horizon Glow Blending Cleanly into Footer (#0a234e) */}
        <div
          className="absolute inset-x-0 bottom-0 h-[48%]"
          style={{
            background:
              "radial-gradient(ellipse 80% 70% at 50% 62%, rgba(22, 86, 184, 0.32) 0%, rgba(10, 35, 78, 0.14) 50%, transparent 82%)",
          }}
        />
        {/* Faint Architectural Blueprint Grid Faded Away at Edges */}
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.6) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage:
              "radial-gradient(ellipse 72% 70% at 62% 38%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.4) 55%, rgba(0,0,0,0) 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 72% 70% at 62% 38%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.4) 55%, rgba(0,0,0,0) 100%)",
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-y-10 lg:gap-x-10 items-start">
        {/* Left Editorial Column (Matches /staff, /about & /events header rhythm) */}
        <div className="lg:col-span-6 space-y-6">
          <CopyReveal as="div">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[1.2px] text-[#8a98ab] hover:text-white transition-colors focus-visible:outline-none focus-visible:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              BACK TO SITE
            </Link>
          </CopyReveal>

          <CopyReveal as="div" delay={0.06} className="flex items-center gap-3.5">
            <div className="relative w-11 h-11 rounded-full bg-white p-0.5 shrink-0 shadow-[0_8px_24px_rgba(14,118,255,0.22)]">
              <Image
                src="/images/shaids-logo.png"
                alt="SHAIDS Emblem"
                width={44}
                height={44}
                className="w-full h-full object-contain"
                priority
              />
            </div>
            <div className="font-mono text-[10.5px] uppercase tracking-[1.4px] leading-snug">
              <div className="text-white font-semibold">SHAIDS · ACPCE</div>
              <div className="text-[#8a98ab]">Department of AI &amp; Data Science</div>
            </div>
          </CopyReveal>

          <div>
            <TextReveal
              text="Administrator Sign In"
              as="h1"
              className="font-sans font-normal tracking-[-0.04em] leading-[1.0] text-white text-[clamp(2.25rem,5.2vw,3.9rem)]"
            />
            <CopyReveal
              delay={0.12}
              className="mt-4 text-[16px] md:text-[17.5px] text-[#b9cde6]/82 max-w-xl leading-[1.52]"
            >
              Authorized portal for managing SHAIDS events, flagship fests, committee rosters,
              faculty profiles, achievements, and homepage updates.
            </CopyReveal>
          </div>

          <CopyReveal
            as="div"
            delay={0.18}
            className="pt-5 border-t border-dotted border-white/[0.16] flex flex-wrap items-center gap-x-6 gap-y-2.5 font-mono text-[10.5px] uppercase tracking-[1.2px] text-[#9aa9bc]"
          >
            <span className="inline-flex items-center gap-1.5 text-white/90">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0e76ff]" aria-hidden="true" />
              {isSupabaseConfigured ? "ROLE-VERIFIED ACCESS" : "LOCAL DEMO MODE"}
            </span>
            <span>MFA READY</span>
            <span>3M AUTO-LOGOUT</span>
          </CopyReveal>
        </div>

        {/* Right Architectural Sign-In Panel */}
        <div className="relative lg:col-span-5 lg:col-start-8 w-full lg:-left-[10px]">
          {/* Soft Ambient Cobalt Glow Behind Panel */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-10 -z-10 opacity-75 blur-[64px]"
            style={{
              background:
                "radial-gradient(circle at 50% 45%, rgba(14, 118, 255, 0.24) 0%, rgba(9, 37, 86, 0.14) 48%, transparent 78%)",
            }}
          />

          <div className="relative p-6 sm:p-8 bg-[#050d1e]/72 backdrop-blur-[16px] border border-white/[0.09] border-t border-t-white/[0.22] shadow-[0_24px_80px_rgba(0,0,0,0.48)] space-y-6">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[-1px] left-[-1px] w-[6px] h-[6px] bg-[#0e76ff]"
            />

            <div className="space-y-1.5 border-b border-dotted border-white/[0.16] pb-4">
              <div className="font-mono text-[10.5px] font-medium uppercase tracking-[1.4px] text-[#60a5fa] flex items-center gap-2">
                <span className="w-[5px] h-[5px] bg-[#0e76ff]" aria-hidden="true" />
                {mfaFactorId ? "TWO-FACTOR VERIFICATION" : "SECURE CREDENTIAL ACCESS"}
              </div>
              <p className="text-[13.5px] text-[#b9cde6]/78 leading-relaxed">
                {mfaFactorId
                  ? "Enter the 6-digit code from your authenticator app to finish signing in."
                  : "Sign in with your registered department email and password."}
              </p>
            </div>

            {!isSupabaseConfigured && !IS_PRODUCTION && (
              <div className="p-3.5 bg-amber-500/10 border-l-2 border-amber-400 text-amber-200 text-xs font-mono flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" aria-hidden="true" />
                <div>
                  <div className="font-bold uppercase tracking-[0.8px]">Local Demo Mode Active</div>
                  <div className="text-[11px] opacity-85 mt-0.5 leading-relaxed">
                    Supabase is unconfigured. Any valid email + password (&ge; 4 chars) opens a
                    local session; database writes remain disabled.
                  </div>
                </div>
              </div>
            )}

            {mfaFactorId ? (
              <form onSubmit={handleMfaVerify} className="space-y-5 font-mono text-[11px]">
                <div>
                  <label
                    htmlFor="admin-mfa-code"
                    className="block uppercase tracking-[1.2px] text-[#9aa9bc] mb-2"
                  >
                    2FA Authenticator Code
                  </label>
                  <div className="relative">
                    <KeyRound
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8a98ab] pointer-events-none"
                      aria-hidden="true"
                    />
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
                      className="w-full bg-[#060f20]/90 border border-white/[0.14] text-white placeholder:text-[#6f8096] pl-10 pr-3.5 py-3 text-[14px] tracking-[0.3em] focus:outline-none focus:border-[#0e76ff] transition-colors"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="ui-button primary allow-parent-hover has-icon w-full disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                >
                  <span className="content btn-primary theme-dark flex-1 justify-center !h-[42px]">
                    <span className="btn-content">
                      <span>{submitting ? "VERIFYING CODE..." : "VERIFY & SIGN IN"}</span>
                      <span>{submitting ? "VERIFYING CODE..." : "VERIFY & SIGN IN"}</span>
                    </span>
                  </span>
                  <span className="icon btn-accent shrink-0 !h-[42px] !w-[42px]">
                    <span className="btn-icon-roll">
                      <span>
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                      <span>
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMfaFactorId(null);
                    setMfaCode("");
                    clearAuthStorage();
                    if (supabase) void supabase.auth.signOut({ scope: "local" }).catch(() => {});
                  }}
                  className="ui-button secondary allow-parent-hover w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                >
                  <span className="content btn-secondary theme-dark !backdrop-blur-none flex-1 justify-center">
                    <span className="btn-content">
                      <span>CANCEL &amp; SWITCH ACCOUNT</span>
                      <span>CANCEL &amp; SWITCH ACCOUNT</span>
                    </span>
                  </span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 font-mono text-[11px]">
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block uppercase tracking-[1.2px] text-[#9aa9bc] mb-2"
                  >
                    Admin Email
                  </label>
                  <div className="relative">
                    <Mail
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7c90a8] pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="admin-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@acpce.ac.in"
                      className="w-full bg-[#060f20]/90 border border-white/[0.14] text-white placeholder:text-[#6f8096] pl-10 pr-3.5 py-3 text-[13.5px] font-sans focus:outline-none focus:border-[#0e76ff] transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label
                      htmlFor="admin-password"
                      className="block uppercase tracking-[1.2px] text-[#9aa9bc]"
                    >
                      Password
                    </label>
                    {capsLockOn && (
                      <span className="text-[10px] tracking-[0.8px] text-amber-300 uppercase">
                        Caps Lock On
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <Lock
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7c90a8] pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="admin-password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onKeyUp={(e) => setCapsLockOn(e.getModifierState("CapsLock"))}
                      onBlur={() => setCapsLockOn(false)}
                      placeholder="Enter password"
                      className="w-full bg-[#060f20]/90 border border-white/[0.14] text-white placeholder:text-[#6f8096] pl-10 pr-11 py-3 text-[13.5px] font-sans focus:outline-none focus:border-[#0e76ff] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#7c90a8] hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0e76ff]"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {TURNSTILE_SITE_KEY && (
                  <div className="bg-[#060f20]/55 border border-white/[0.1] px-2 py-2 flex items-center justify-center">
                    <TurnstileWidget
                      resetKey={turnstileResetKey}
                      onTokenChange={setTurnstileToken}
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="ui-button primary allow-parent-hover has-icon w-full disabled:opacity-60 mt-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e76ff]"
                >
                  <span className="content btn-primary theme-dark flex-1 justify-center !h-[42px]">
                    <span className="btn-content">
                      <span>{submitting ? "VERIFYING..." : "SIGN IN TO PORTAL"}</span>
                      <span>{submitting ? "VERIFYING..." : "SIGN IN TO PORTAL"}</span>
                    </span>
                  </span>
                  <span className="icon btn-accent shrink-0 !h-[42px] !w-[42px]">
                    <span className="btn-icon-roll">
                      <span>
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                      <span>
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </span>
                  </span>
                </button>
              </form>
            )}

            <div className="pt-3.5 border-t border-dotted border-white/[0.14] flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[1.1px] text-[#7b8da5]">
              <span>Authorized Personnel Only</span>
              <span>ACPCE · 410210</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
