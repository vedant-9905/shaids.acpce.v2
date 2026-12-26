# SHAIDS Website v2.0

Official web platform for **SHAIDS (Student Hub for Artificial Intelligence & Data Science)** — Department of Artificial Intelligence & Data Science, A. C. Patil College of Engineering (ACPCE), Navi Mumbai.

## Tech Stack
- **Framework:** Next.js `16.4.6` (App Router, Turbopack)
- **UI & Motion:** React `19.3.0`, TypeScript `5.x`, Tailwind CSS `4.x`, Framer Motion `13.x`, Lenis, Lucide React, Sonner
- **Backend:** Supabase (`@supabase/supabase-js` `2.117.3` — PostgreSQL, Auth, Realtime, Storage) + `server-only` admin API layer
- **Media & Mail:** `heic2any` (lazy-loaded client HEIC/HEIF conversion), `OffscreenCanvas` Web Worker WebP compression, `nodemailer` SMTP
- **Hosting / CI:** Vercel + GitHub Actions (`.github/workflows/ci.yml` on `main` including `npm run verify:prod`)

## Architecture & Implemented Features

### Security, RBAC, 2FA & Bot Protection
- Hardened security headers in `next.config.ts` (`Content-Security-Policy` incl. `worker-src 'self' blob:`, `manifest-src 'self'`, `media-src`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, `Cross-Origin-Opener-Policy: same-origin`, `Cache-Control: no-store` on `/admin/*` & `/api/admin/*`, `productionBrowserSourceMaps: false`) plus RFC 9116 `public/.well-known/security.txt`.
- `noindex, nofollow` on `/admin` (`src/app/admin/layout.tsx`), dynamic `sitemap.xml` (`getCachedPublicContent()`, `revalidate = 300`), `buildPageMetadata` with safe custom OG image URLs, and `\u003c`-escaped JSON-LD on root layout (`EducationalOrganization`) and `/events/[id]` (`Event`).
- Role-based schema in `src/lib/supabase-schema.sql`: `public.admin_roles`, `public.is_admin()`, `public.is_superadmin()`, `public.audit_logs`, `public.admin_invites` (service-role only), `display_order` columns on `team`, `staff`, `toppers`, and `domain_awards`, and attribution columns across all 12 tables with `public.is_admin()` write RLS policies (including `shaids-assets` storage).
- Ephemeral `sessionStorage` Supabase auth (`autoRefreshToken: false`, `detectSessionInUrl: false`, `clearAuthStorage()`), immediate logout on `pagehide` / leaving `/admin`, hard JWT `expires_at` verification, **TOTP 2FA (AAL2)** enrollment UI (`AdminMfaCard` in **Audit & Storage**) + server/client enforcement, and exponential login backoff after 5 failed attempts.
- Optional **Cloudflare Turnstile** bot verification (`src/lib/turnstile.ts`, `TurnstileWidget.tsx`, `/api/auth/verify-turnstile`, and `/api/admin/accept-invite`) — activates automatically when Turnstile env vars are set without locking out unconfigured environments.
- Optional **Upstash Redis distributed rate limiting** (`checkDistributedRateLimit` in `src/lib/supabase-admin.ts`) with automatic fallback to an evicted in-memory sliding window when Upstash env vars are absent.
- Private single-use email-locked admin invite onboarding (`/admin/invite`, `/api/admin/invites`, `/api/admin/accept-invite`, `src/lib/mailer.ts` over SMTP via `nodemailer`) integrated with `public.admin_roles` and `public.audit_logs`.
- Local Demo Mode login is blocked in `production`.

### Hybrid Caching, Sync & Academic Year Rollover
- Tagged server loader (`src/lib/server-content.ts`) using `unstable_cache` (`content:*`, `revalidate: 3600`) hydrating `ContentProvider` with `initialData`.
- On-demand invalidation via `/api/revalidate` (`revalidateTag(tag, { expire: 0 })`) triggered after admin mutations; background `30s` polling scoped to `/admin`, paired with Supabase Realtime and `BroadcastChannel` / `localStorage` cross-tab sync.
- June 1 Academic Year Cycle Engine (`FIRST_COMMITTEE_START_YEAR = 2026`, `useSyncExternalStore`) powering `AcademicYearSelector` across `/team`, `/events`, `/about/achievements/{projects,highlights,nptel}`, and flagship fests.

### Media Pipeline & Admin Console
- Strict raster upload validation (`.svg` banned, `validateImageMagicBytes` header verification incl. ISO BMFF `ftyp` brands for HEIC/HEIF, `100 MP` decompression-bomb guard), lazy-loaded `heic2any` HEIC→JPEG conversion, `OffscreenCanvas` Web Worker image compression (`25 MB` cap → `1600px` WebP with main-thread fallback), CSPRNG `generateUUID()` storage keys, and `ImageCropperModal` `1600px` WebP export.
- PDF brochure uploads (`uploadBrochureFile`) with `%PDF-` magic-byte verification and `15 MB` cap.
- Drag/arrow gallery reordering, ID-based `display_order` reordering across filtered academic years, **Audit & Storage** tab (2FA enrollment, audit logs, orphan scanner), and Superadmin-only **Manage Admins** tab (CRUD + private invites).

### UI & Performance Highlights
- Collapsing hero with `SHAIDS` display wordmark, full-form identity line, `Innovating Intelligence` tagline, geodesic constellation background (`BASE_VERTICES`/`BASE_SUB_FACES` precomputed, unmounted once scrolled past), and frosted press card.
- Spatial multi-layered radial/linear gradient transition in `FeatureNarrativeSection` (`#eaf1f7` hero handoff → cobalt horizon → `#0a234e` footer handoff) with per-band `data-theme` header switching and zero offscreen blur passes.
- Translucent black-and-blue floating `OverlayScrollbar` (`rAF`-synced with `ResizeObserver` on `documentElement` and `body`).
- Seamless sapphire `Footer` with ACPCE institutional lockup and scroll-revealed `SHAIDS` wordmark (`FooterShowcase`).
- `next/image` AVIF/WebP pipeline (`30-day` cache TTL), `optimizePackageImports`, `display: "swap"` Google Fonts (`Archivo`, `Archivo_Narrow`), and `visibilityState`-guarded carousel autoplay.

## Routes & API Endpoints

### Public Pages
- `/` — Home (collapsing hero, narrative gradient section, footer showcase)
- `/about` → `/about/overview`, `/about/messages`, `/about/achievements` (`/highlights`, `/nptel`, `/projects`)
- `/events`, `/events/[id]`, `/events/fests/vectors`, `/events/fests/kurukshetra`, `/events/fests/rhythms`
- `/resources`, `/resources/[id]`
- `/team`, `/team/[id]`, `/team/individual/[id]`
- `/staff`, `/staff/[id]`
- `/privacy`, `/terms`
- `/robots.txt`, `/sitemap.xml`, `/.well-known/security.txt`, `/manifest.json`

### Admin & API Routes
- `/admin`, `/admin/login`, `/admin/invite`
- `GET /api/health`
- `POST /api/auth/verify-turnstile`
- `POST /api/revalidate`
- `GET | POST | PATCH | DELETE /api/admin/users` (Superadmin-only)
- `GET | POST | DELETE /api/admin/invites` (Superadmin-only)
- `GET | POST /api/admin/accept-invite`
- `GET /api/admin/audit-logs`
- `GET | DELETE /api/admin/storage-orphans`

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3001`.

### Environment Variables
- `NEXT_PUBLIC_SITE_URL` — canonical site URL (defaults to `https://shaids-acpce-v2.vercel.app`)
- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase anon/public key
- `SUPABASE_SERVICE_ROLE_KEY` — server-only key for `/api/admin/*` routes
- `REVALIDATE_SECRET` — optional server-only secret for `/api/revalidate`
- `SMTP_USER` / `SMTP_PASS` — SMTP credentials for one-time admin invite emails (optional `SMTP_HOST`, `SMTP_PORT`, `SMTP_FROM`)
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` — optional Cloudflare Turnstile bot protection keys
- `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` — optional Upstash Redis REST credentials for distributed API rate limiting

## Quality Gate (`.github/workflows/ci.yml`)
Runs on pushes and pull requests to `main`:
1. `npx --no-install tsc --noEmit`
2. `npx --no-install eslint .`
3. `npm run build` (with placeholder Supabase env vars)
4. `npm run verify:prod` (`scripts/verify-production.mjs` — boots the production build and asserts HTTP `200`, required security headers, `no-store` caching, SEO/manifest/security.txt tokens, and `401`/`503` locks on protected admin APIs)
