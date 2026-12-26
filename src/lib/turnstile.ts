import "server-only";

export const isTurnstileConfigured = (): boolean =>
  Boolean(process.env.TURNSTILE_SECRET_KEY?.trim());

export interface TurnstileResult {
  ok: boolean;
  skipped?: boolean;
  error?: string;
}

/**
 * Verifies a Cloudflare Turnstile response token server-side.
 * If TURNSTILE_SECRET_KEY is not configured, skips enforcement gracefully
 * so environments without Turnstile keys remain accessible.
 */
export async function verifyTurnstileToken(
  token: string | null | undefined,
  remoteIp?: string
): Promise<TurnstileResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim() || "";
  if (!secret) {
    return { ok: true, skipped: true };
  }

  const trimmedToken = (token || "").trim();
  if (!trimmedToken || trimmedToken.length > 4096) {
    return { ok: false, error: "Please complete the human verification challenge." };
  }

  try {
    const formData = new URLSearchParams();
    formData.set("secret", secret);
    formData.set("response", trimmedToken);
    if (remoteIp && remoteIp !== "unknown") {
      formData.set("remoteip", remoteIp);
    }

    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formData.toString(),
      cache: "no-store",
    });

    if (!res.ok) {
      return { ok: false, error: "Human verification service returned an error." };
    }

    const data = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    if (!data.success) {
      return { ok: false, error: "Human verification failed. Please retry the challenge." };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Unable to reach human verification service." };
  }
}
