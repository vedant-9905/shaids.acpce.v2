import "server-only";

import nodemailer from "nodemailer";

const smtpHost = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
const smtpPort = Number(process.env.SMTP_PORT || "465");
const smtpUser = process.env.SMTP_USER?.trim() || "";
const smtpPass = process.env.SMTP_PASS?.replace(/\s+/g, "") || "";
const smtpFrom =
  process.env.SMTP_FROM?.trim() || (smtpUser ? `"SHAIDS ACPCE" <${smtpUser}>` : "");

export const isMailerConfigured = (): boolean => Boolean(smtpUser && smtpPass && smtpFrom);

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

interface SendAdminInviteEmailOptions {
  to: string;
  recipientName?: string | null;
  inviteUrl: string;
  expiresInHours: number;
}

export interface SendInviteEmailResult {
  sent: boolean;
  error?: string;
}

/**
 * Sends a single-use SHAIDS admin onboarding email over SMTP (Gmail App Password
 * by default). Never throws so invite link creation stays reliable if SMTP fails.
 */
export async function sendAdminInviteEmail({
  to,
  recipientName,
  inviteUrl,
  expiresInHours,
}: SendAdminInviteEmailOptions): Promise<SendInviteEmailResult> {
  if (!isMailerConfigured()) {
    return {
      sent: false,
      error: "Email delivery is not configured (set SMTP_USER and SMTP_PASS).",
    };
  }

  const safeGreetingName = recipientName?.trim() ? ` ${escapeHtml(recipientName.trim())}` : "";
  const plainGreetingName = recipientName?.trim() ? ` ${recipientName.trim()}` : "";
  const safeUrl = escapeHtml(inviteUrl);
  const expiryLabel = expiresInHours === 1 ? "1 hour" : `${expiresInHours} hours`;

  const text = [
    `Hello${plainGreetingName},`,
    "",
    "You have been invited to SHAIDS - ACPCE as an Admin.",
    `Use the one-time link below within ${expiryLabel} to set up your account and choose your private password:`,
    "",
    inviteUrl,
    "",
    "This link is locked to your email address and can only be used once.",
    "If you did not expect this invitation, you can safely ignore this email.",
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:24px;background:#02040a;color:#e5e7eb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:520px;margin:0 auto;background:#080d1a;border:1px solid rgba(255,255,255,0.12);padding:28px;">
    <h1 style="margin:0 0 12px;font-size:20px;line-height:1.35;color:#ffffff;">You have been invited to SHAIDS - ACPCE as an Admin</h1>
    <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#cbd5e1;">
      Hello${safeGreetingName},
    </p>
    <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#cbd5e1;">
      You have been invited to <strong>SHAIDS - ACPCE</strong> as an Admin. Click the button below within <strong>${escapeHtml(expiryLabel)}</strong> to set up your account and choose your private password.
    </p>
    <div style="margin:0 0 22px;">
      <a href="${safeUrl}" style="display:inline-block;padding:12px 24px;background:#0e76ff;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;">
        Set Up Admin Account
      </a>
    </div>
    <p style="margin:0 0 12px;font-size:12px;line-height:1.5;color:#94a3b8;">
      This one-time link is locked to <strong>${escapeHtml(to)}</strong> and stops working after first use.
    </p>
    <p style="margin:0;font-size:11px;line-height:1.5;color:#64748b;word-break:break-all;">
      Or open directly: <a href="${safeUrl}" style="color:#60a5fa;">${safeUrl}</a>
    </p>
  </div>
</body>
</html>`;

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: smtpFrom,
      to,
      subject: "You have been invited to SHAIDS - ACPCE as an Admin",
      text,
      html,
    });

    return { sent: true };
  } catch (err) {
    console.error("SMTP invite send failed:", err instanceof Error ? err.message : "Unknown error");
    return { sent: false, error: "Failed to send invite email over SMTP." };
  }
}
