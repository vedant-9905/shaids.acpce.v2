"use client";

import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

function excludeAdminRoutes<T extends { url: string }>(event: T): T | null {
  try {
    const pathname = new URL(event.url).pathname;
    if (pathname.startsWith("/admin")) return null;
  } catch {
    if (event.url.includes("/admin")) return null;
  }
  return event;
}

/**
 * Cookieless, first-party Vercel Web Analytics (50k/mo free Hobby) and
 * Speed Insights (10k/30d free Hobby). Excludes /admin routes automatically.
 */
export default function VercelTelemetry() {
  return (
    <>
      <Analytics beforeSend={excludeAdminRoutes} />
      <SpeedInsights beforeSend={excludeAdminRoutes} />
    </>
  );
}
