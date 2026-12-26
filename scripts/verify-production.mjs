import { spawn } from "node:child_process";

const PORT = Number(process.env.VERIFY_PORT || "3199");
const BASE_URL = `http://127.0.0.1:${PORT}`;
const START_TIMEOUT_MS = 25_000;

const REQUIRED_HEADERS = [
  "content-security-policy",
  "x-frame-options",
  "x-content-type-options",
  "referrer-policy",
  "permissions-policy",
  "strict-transport-security",
  "cross-origin-opener-policy",
];

const PUBLIC_ROUTES = [
  "/",
  "/about/overview",
  "/about/messages",
  "/about/achievements",
  "/events",
  "/events/fests/vectors",
  "/events/fests/kurukshetra",
  "/events/fests/rhythms",
  "/resources",
  "/team",
  "/staff",
  "/privacy",
  "/terms",
  "/admin/login",
  "/admin/invite",
];

const META_ENDPOINTS = [
  { path: "/robots.txt", expectedIncludes: "Disallow: /admin" },
  { path: "/sitemap.xml", expectedIncludes: "<urlset" },
  { path: "/.well-known/security.txt", expectedIncludes: "Contact:" },
  { path: "/manifest.json", expectedIncludes: "icon-512.png" },
];

const PROTECTED_API_ENDPOINTS = [
  "/api/admin/users",
  "/api/admin/invites",
  "/api/admin/audit-logs",
  "/api/admin/storage-orphans",
];

function assert(condition, message) {
  if (!condition) {
    throw new Error(`VERIFICATION FAILED: ${message}`);
  }
}

async function waitForServer() {
  const deadline = Date.now() + START_TIMEOUT_MS;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${BASE_URL}/api/health`);
      if (res.status === 200 || res.status === 503) return;
    } catch {
      // Server still booting
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Server did not respond on ${BASE_URL}/api/health within ${START_TIMEOUT_MS}ms`);
}

function checkSecurityHeaders(res, route) {
  for (const name of REQUIRED_HEADERS) {
    const val = res.headers.get(name);
    assert(Boolean(val), `${route} missing required header '${name}'`);
  }
  assert(
    res.headers.get("x-frame-options")?.toUpperCase() === "DENY",
    `${route} X-Frame-Options must be DENY`
  );
  assert(
    res.headers.get("x-content-type-options")?.toLowerCase() === "nosniff",
    `${route} X-Content-Type-Options must be nosniff`
  );
  assert(
    res.headers.get("cross-origin-opener-policy")?.toLowerCase() === "same-origin",
    `${route} COOP must be same-origin`
  );
  assert(
    !res.headers.get("x-powered-by"),
    `${route} must not leak X-Powered-By header`
  );
  const csp = res.headers.get("content-security-policy") || "";
  assert(csp.includes("worker-src"), `${route} CSP missing worker-src`);
  assert(csp.includes("frame-ancestors 'none'"), `${route} CSP missing frame-ancestors 'none'`);
}

async function main() {
  const server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(PORT)],
    {
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env, NODE_ENV: "production" },
    }
  );

  let serverLogs = "";
  server.stdout.on("data", (d) => {
    serverLogs += d.toString();
  });
  server.stderr.on("data", (d) => {
    serverLogs += d.toString();
  });

  try {
    await waitForServer();
    console.log(`[verify] Server ready at ${BASE_URL}`);

    // 1. Public routes & security headers
    for (const route of PUBLIC_ROUTES) {
      const res = await fetch(`${BASE_URL}${route}`, { redirect: "manual" });
      assert(res.status === 200, `${route} returned HTTP ${res.status} (expected 200)`);
      checkSecurityHeaders(res, route);
      if (route.startsWith("/admin")) {
        const cc = res.headers.get("cache-control") || "";
        assert(cc.includes("no-store"), `${route} must set Cache-Control: no-store`);
      }
      const html = await res.text();
      assert(html.length > 500, `${route} HTML response unexpectedly empty (${html.length} bytes)`);
      assert(!html.includes("NEXT_HTTP_ERROR_FALLBACK"), `${route} rendered an error fallback`);
    }
    console.log(`[verify] ${PUBLIC_ROUTES.length} routes passed HTTP 200 + security headers`);

    // 2. Metadata / SEO / Security endpoints
    for (const { path, expectedIncludes } of META_ENDPOINTS) {
      const res = await fetch(`${BASE_URL}${path}`);
      assert(res.status === 200, `${path} returned HTTP ${res.status}`);
      const body = await res.text();
      assert(body.includes(expectedIncludes), `${path} missing expected token '${expectedIncludes}'`);
    }
    console.log(`[verify] ${META_ENDPOINTS.length} metadata/security endpoints passed`);

    // 3. Unauthenticated admin API endpoints must deny access and never cache
    for (const apiPath of PROTECTED_API_ENDPOINTS) {
      const res = await fetch(`${BASE_URL}${apiPath}`);
      assert(
        res.status === 401 || res.status === 503,
        `${apiPath} must reject unauthenticated requests (got ${res.status})`
      );
      const cc = res.headers.get("cache-control") || "";
      assert(cc.includes("no-store"), `${apiPath} must set Cache-Control: no-store`);
    }
    console.log(`[verify] ${PROTECTED_API_ENDPOINTS.length} protected admin APIs locked`);

    // 4. Health endpoint contract sanity (accepts 503 when CI uses placeholder Supabase URL)
    const health = await fetch(`${BASE_URL}/api/health`);
    assert(
      health.status === 200 || health.status === 503,
      `/api/health returned unexpected HTTP ${health.status}`
    );
    const healthJson = await health.json();
    assert(typeof healthJson?.ok === "boolean", `/api/health missing boolean 'ok' field`);
    if (process.env.VERIFY_REQUIRE_DB === "true") {
      assert(healthJson.ok === true && healthJson.dbReachable === true, `/api/health DB unreachable`);
    }

    // 5. Turnstile pre-flight responds cleanly without crashing
    const tsRes = await fetch(`${BASE_URL}/api/auth/verify-turnstile`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: "" }),
    });
    assert(
      tsRes.status === 200 || tsRes.status === 400,
      `/api/auth/verify-turnstile returned unexpected HTTP ${tsRes.status}`
    );

    console.log("[verify] ALL production smoke & security header checks passed!");
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
    if (serverLogs) {
      console.error("--- Server logs ---\n" + serverLogs.slice(-2000));
    }
    process.exitCode = 1;
  } finally {
    server.kill("SIGTERM");
  }
}

await main();
