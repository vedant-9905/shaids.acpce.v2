"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Copy, KeyRound, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

interface TotpFactor {
  id: string;
  friendly_name?: string;
  status: string;
  created_at?: string;
}

export default function AdminMfaCard() {
  const [loading, setLoading] = useState(true);
  const [factors, setFactors] = useState<TotpFactor[]>([]);
  const [enrolling, setEnrolling] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [pendingFactorId, setPendingFactorId] = useState<string | null>(null);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [verifyCode, setVerifyCode] = useState("");
  const [copiedSecret, setCopiedSecret] = useState(false);

  const loadFactors = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      return [] as TotpFactor[];
    }
    const { data, error } = await supabase.auth.mfa.listFactors();
    if (error) {
      throw new Error(error.message);
    }
    return (data?.totp || []) as TotpFactor[];
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadFactors()
      .then((list) => {
        if (!cancelled) setFactors(list);
      })
      .catch(() => {
        // Ignore when offline or unconfigured
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [loadFactors]);

  const handleStartEnroll = async () => {
    if (!isSupabaseConfigured || !supabase) {
      toast.error("Live Supabase Auth session required to enroll 2FA.");
      return;
    }

    setEnrolling(true);
    try {
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: `SHAIDS Admin (${new Date().toISOString().slice(0, 10)})`,
      });
      if (error || !data?.id) {
        toast.error(error?.message || "Failed to start 2FA enrollment.");
        return;
      }

      setPendingFactorId(data.id);
      setQrCode(data.totp?.qr_code || null);
      setSecret(data.totp?.secret || null);
      setVerifyCode("");
    } finally {
      setEnrolling(false);
    }
  };

  const handleVerifyEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !pendingFactorId) return;

    const clean = verifyCode.replace(/\s+/g, "");
    if (!/^\d{6}$/.test(clean)) {
      toast.error("Enter the 6-digit code from your authenticator app.");
      return;
    }

    setVerifying(true);
    try {
      const { error } = await supabase.auth.mfa.challengeAndVerify({
        factorId: pendingFactorId,
        code: clean,
      });
      if (error) {
        toast.error(error.message || "Invalid verification code.");
        return;
      }

      toast.success("TOTP 2FA enabled! AAL2 is now enforced on sign-in.");
      setPendingFactorId(null);
      setQrCode(null);
      setSecret(null);
      setVerifyCode("");
      const updated = await loadFactors();
      setFactors(updated);
    } finally {
      setVerifying(false);
    }
  };

  const handleRemoveFactor = async (factorId: string) => {
    if (!supabase) return;
    const { error } = await supabase.auth.mfa.unenroll({ factorId });
    if (error) {
      toast.error(error.message || "Could not remove 2FA factor.");
      return;
    }
    toast.success("Authenticator factor removed.");
    const updated = await loadFactors();
    setFactors(updated);
  };

  const handleCancelEnroll = async () => {
    if (supabase && pendingFactorId) {
      await supabase.auth.mfa.unenroll({ factorId: pendingFactorId }).catch(() => {});
    }
    setPendingFactorId(null);
    setQrCode(null);
    setSecret(null);
    setVerifyCode("");
  };

  const verifiedFactors = factors.filter((f) => f.status === "verified");

  return (
    <section className="card-frosted p-6 border border-white/10 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mono-small text-[#0e76ff] font-bold flex items-center gap-2">
            <KeyRound className="w-4 h-4" /> ACCOUNT SECURITY &bull; TOTP 2FA (AAL2)
          </div>
          <p className="text-xs font-mono text-[#a3a3a3] mt-1">
            Protect your admin login with Google Authenticator, 1Password, or Authy. Enforced on
            every sign-in and admin API call once enabled.
          </p>
        </div>

        {!pendingFactorId && (
          <button
            type="button"
            disabled={enrolling || !isSupabaseConfigured}
            onClick={() => void handleStartEnroll()}
            className="px-4 py-2 bg-[#0e76ff] hover:bg-[#0062df] disabled:opacity-50 text-white font-mono text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            {enrolling ? "GENERATING..." : verifiedFactors.length > 0 ? "ADD AUTHENTICATOR" : "ENABLE 2FA"}
          </button>
        )}
      </div>

      {loading ? (
        <div className="font-mono text-xs text-[#a3a3a3]">CHECKING 2FA STATUS...</div>
      ) : pendingFactorId ? (
        <div className="p-4 bg-[#02040a] border border-[#262626] grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="flex flex-col items-center gap-3">
            {qrCode ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={qrCode}
                alt="Scan QR code with your authenticator app"
                width={180}
                height={180}
                className="bg-white p-2 border border-white/20"
              />
            ) : (
              <div className="text-xs font-mono text-[#a3a3a3]">QR unavailable — use key below.</div>
            )}
            {secret && (
              <div className="flex items-center gap-2 font-mono text-[11px] text-[#a3a3a3]">
                <code className="px-2 py-1 bg-[#080d1a] border border-[#262626] text-white select-all">
                  {secret}
                </code>
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard.writeText(secret);
                    setCopiedSecret(true);
                    window.setTimeout(() => setCopiedSecret(false), 2000);
                  }}
                  aria-label="Copy secret key"
                  className="p-1.5 border border-[#262626] hover:border-[#0e76ff] text-white cursor-pointer"
                >
                  {copiedSecret ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            )}
          </div>

          <form onSubmit={handleVerifyEnroll} className="space-y-3 font-mono text-xs">
            <div className="text-white font-bold">
              Scan the QR code, then enter the 6-digit code to activate 2FA:
            </div>
            <input
              type="text"
              inputMode="numeric"
              pattern="\d{6}"
              maxLength={6}
              required
              autoComplete="one-time-code"
              value={verifyCode}
              onChange={(e) => setVerifyCode(e.target.value)}
              placeholder="000000"
              className="w-full bg-[#080d1a] border border-[#262626] text-white px-3.5 py-2.5 tracking-[0.25em] focus:outline-none focus:border-[#0e76ff]"
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={verifying}
                className="flex-1 py-2.5 bg-[#0e76ff] hover:bg-[#0062df] disabled:opacity-60 text-white font-bold cursor-pointer"
              >
                {verifying ? "VERIFYING..." : "CONFIRM & ACTIVATE"}
              </button>
              <button
                type="button"
                onClick={() => void handleCancelEnroll()}
                className="px-4 py-2.5 border border-[#262626] text-[#a3a3a3] hover:text-white cursor-pointer"
              >
                CANCEL
              </button>
            </div>
          </form>
        </div>
      ) : verifiedFactors.length === 0 ? (
        <div className="text-xs font-mono text-amber-300 bg-amber-500/10 border border-amber-500/30 p-3">
          No authenticator enrolled yet. Enable 2FA to require AAL2 verification on login.
        </div>
      ) : (
        <div className="space-y-2 font-mono text-xs">
          {verifiedFactors.map((factor) => (
            <div
              key={factor.id}
              className="p-3 bg-[#080d1a] border border-[#262626] flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold">
                  ACTIVE
                </span>
                <span className="text-white font-bold">
                  {factor.friendly_name || "TOTP Authenticator"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => void handleRemoveFactor(factor.id)}
                className="text-red-400 hover:underline inline-flex items-center gap-1 font-bold cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> REMOVE
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
