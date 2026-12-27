"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";
import { toast } from "sonner";
import TurnstileWidget, { TURNSTILE_SITE_KEY } from "@/components/TurnstileWidget";

interface InviteValidationState {
  status: "checking" | "valid" | "invalid" | "completed";
  invitedEmail: string;
  invitedName: string;
  expiresAt: string;
  error: string;
}

function AdminInviteAcceptInner() {
  const searchParams = useSearchParams();
  const token = (searchParams.get("token") || "").trim();

  const [inviteState, setInviteState] = useState<InviteValidationState>({
    status: token ? "checking" : "invalid",
    invitedEmail: "",
    invitedName: "",
    expiresAt: "",
    error: token ? "" : "Missing invite token. Please open the full link sent to you.",
  });

  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    async function validateToken() {
      try {
        const res = await fetch(
          `/api/admin/accept-invite?token=${encodeURIComponent(token)}`,
          { cache: "no-store" }
        );
        const json = (await res.json()) as {
          valid?: boolean;
          invitedEmail?: string;
          invitedName?: string;
          expiresAt?: string;
          error?: string;
        };
        if (cancelled) return;

        if (res.ok && json.valid && json.invitedEmail) {
          setInviteState({
            status: "valid",
            invitedEmail: json.invitedEmail,
            invitedName: json.invitedName || "",
            expiresAt: json.expiresAt || "",
            error: "",
          });
          if (json.invitedName) setDisplayName(json.invitedName);
        } else {
          setInviteState({
            status: "invalid",
            invitedEmail: "",
            invitedName: "",
            expiresAt: "",
            error: json.error || "This invite link is invalid, expired, or has already been used.",
          });
        }
      } catch {
        if (cancelled) return;
        setInviteState({
          status: "invalid",
          invitedEmail: "",
          invitedName: "",
          expiresAt: "",
          error: "Could not verify this invite link. Please try again shortly.",
        });
      }
    }

    void validateToken();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || inviteState.status !== "valid") return;

    const cleanName = displayName.trim();
    if (cleanName.length < 2 || cleanName.length > 80) {
      toast.error("Please enter your full name (2–80 characters).");
      return;
    }
    if (
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/\d/.test(password) ||
      !/[^A-Za-z0-9\s]/.test(password)
    ) {
      toast.error("Use 8+ chars with uppercase, lowercase, number, and symbol.");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }
    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      toast.error("Please complete the human verification challenge.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/accept-invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          email: inviteState.invitedEmail,
          displayName: cleanName,
          password,
          turnstileToken,
        }),
      });
      const json = (await res.json()) as { success?: boolean; error?: string };

      if (!res.ok || !json.success) {
        setTurnstileResetKey((prev) => prev + 1);
        toast.error(json.error || "Onboarding failed.");
        return;
      }

      setPassword("");
      setConfirmPassword("");
      setInviteState((prev) => ({ ...prev, status: "completed" }));
      toast.success("Admin account created! You can now sign in.");
    } catch {
      toast.error("Network error while setting up your account.");
    } finally {
      setSubmitting(false);
    }
  };

  const rules = [
    { label: "8+ CHARS", ok: password.length >= 8 },
    { label: "UPPER", ok: /[A-Z]/.test(password) },
    { label: "LOWER", ok: /[a-z]/.test(password) },
    { label: "NUMBER", ok: /\d/.test(password) },
    { label: "SYMBOL", ok: /[^A-Za-z0-9\s]/.test(password) },
    { label: "MATCH", ok: Boolean(password) && password === confirmPassword },
  ];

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
            <ShieldCheck className="w-4 h-4" /> ADMIN ONBOARDING
          </div>
          <h1 className="text-3xl font-bold font-sans tracking-tight">Activate Admin Account</h1>
          <p className="text-xs text-[#a3a3a3]">
            Set up your private SHAIDS - ACPCE admin credentials using this one-time link.
          </p>
        </div>

        {inviteState.status === "checking" && (
          <div className="py-8 flex flex-col items-center gap-3 font-mono text-xs text-[#a3a3a3]">
            <div className="w-5 h-5 border-2 border-[#0e76ff] border-t-transparent rounded-full animate-spin" />
            VERIFYING INVITE LINK...
          </div>
        )}

        {inviteState.status === "invalid" && (
          <div className="py-4 text-center space-y-4">
            <AlertTriangle className="w-8 h-8 text-red-400 mx-auto" />
            <div className="font-bold text-white">Invite Unavailable</div>
            <p className="text-xs text-[#a3a3a3]">{inviteState.error}</p>
            <Link
              href="/admin/login"
              className="inline-flex items-center justify-center px-5 py-2.5 border border-[#262626] bg-[#080d1a] hover:border-[#0e76ff] font-mono text-xs text-white transition-colors"
            >
              GO TO ADMIN SIGN IN
            </Link>
          </div>
        )}

        {inviteState.status === "completed" && (
          <div className="py-4 text-center space-y-4">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
            <div className="font-bold text-white text-lg">Account Ready</div>
            <p className="text-xs text-[#a3a3a3]">
              Your admin account is active for{" "}
              <span className="text-white font-semibold">{inviteState.invitedEmail}</span>.
            </p>
            <Link
              href="/admin/login"
              className="w-full py-3 bg-[#0e76ff] hover:bg-[#0062df] font-mono text-xs text-white font-bold inline-flex items-center justify-center gap-2 transition-colors"
            >
              SIGN IN TO ADMIN PORTAL
            </Link>
          </div>
        )}

        {inviteState.status === "valid" && (
          <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
            <div>
              <label htmlFor="invite-email" className="block text-[#a3a3a3] mb-1.5">
                LOCKED EMAIL ADDRESS
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a3a3a3]" />
                <input
                  id="invite-email"
                  type="email"
                  readOnly
                  value={inviteState.invitedEmail}
                  className="w-full bg-[#080d1a]/60 border border-[#262626] text-white/70 pl-10 pr-3.5 py-2.5 cursor-not-allowed"
                />
              </div>
            </div>

            <div>
              <label htmlFor="invite-name" className="block text-[#a3a3a3] mb-1.5">
                YOUR FULL NAME *
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a3a3a3]" />
                <input
                  id="invite-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  autoComplete="name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full bg-[#080d1a] border border-[#262626] text-white pl-10 pr-3.5 py-2.5 focus:outline-none focus:border-[#0e76ff]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="invite-password" className="block text-[#a3a3a3] mb-1.5">
                CREATE PRIVATE PASSWORD *
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a3a3a3]" />
                <input
                  id="invite-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 chars (A-z, 0-9, symbol)"
                  className="w-full bg-[#080d1a] border border-[#262626] text-white pl-10 pr-10 py-2.5 focus:outline-none focus:border-[#0e76ff]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#a3a3a3] hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="invite-confirm" className="block text-[#a3a3a3] mb-1.5">
                CONFIRM PASSWORD *
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a3a3a3]" />
                <input
                  id="invite-confirm"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full bg-[#080d1a] border border-[#262626] text-white pl-10 pr-3.5 py-2.5 focus:outline-none focus:border-[#0e76ff]"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1 text-[10px]">
              {rules.map((rule) => (
                <span
                  key={rule.label}
                  className={`px-2 py-0.5 border ${
                    rule.ok
                      ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                      : "bg-[#080d1a] border-[#262626] text-[#a3a3a3]"
                  }`}
                >
                  {rule.label}
                </span>
              ))}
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
              {submitting ? "CREATING ACCOUNT..." : "CREATE MY ADMIN ACCOUNT"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function AdminInvitePage() {
  return (
    <Suspense
      fallback={
        <div
          className="w-full min-h-dvh bg-[#02040a] text-[#a3a3a3] flex items-center justify-center font-mono text-xs"
          data-theme="dark"
        >
          LOADING ONBOARDING FORM...
        </div>
      }
    >
      <AdminInviteAcceptInner />
    </Suspense>
  );
}
