# SHAIDS v2.0 Migration Progress

**Branch:** `migration` (fast-forwarded to `ui-ux` `6a0e50e`)  
**Reference Specs (Local Untracked Only):** `V2_BLUEPRINT.md`, `V2_IDEAS.md`  
**Invariant Constraints:**
- Never stage or commit `V2_BLUEPRINT.md` or `V2_IDEAS.md`; always stage explicit file paths.
- Never modify the homepage (`src/app/page.tsx`, `CollapsingHeroSection.tsx`, `FeatureNarrativeSection.tsx`, `HeroImageCarousel.tsx`, `GeodesicVectorBackground.tsx`).
- Preserve the v2.0 dark `#02040a` / `#0e76ff` / `card-frosted` / `has-pin` Sharplink design language across all sub-routes and admin views.

## Completed — Chunk 1 (Security Headers, RBAC/Audit SQL, Academic Year Engine & Utilities)
- `next.config.ts`: Added `headers()` for `/(.*)` with `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security`.
- `src/app/admin/layout.tsx`, `src/app/layout.tsx`: Added `noindex, nofollow` admin layout and `\u003c`-escaped Organization JSON-LD.
- `src/lib/supabase-schema.sql`: Added `created_by`, `updated_by`, `updated_by_name` across all 12 tables, `public.admin_roles`, `public.is_admin()`, `public.is_superadmin()`, `public.audit_logs`, and migrated all 12 tables + `shaids-assets` storage write policies to `public.is_admin()`.
- `src/lib/utils.ts`, `src/lib/use-academic-year.ts`: Added `buildSafeMailto` (wired into `/team*` & `/staff*`) and the June 1 Academic Year Cycle Engine (`FIRST_COMMITTEE_START_YEAR = 2026`, `buildCommitteeYears`, `resolveDefaultAcademicYear`, SSR-safe `useCurrentAcademicYear` via `useSyncExternalStore`).

## Completed — Chunk 2 (Server-Only Admin Client & `/api/*` Route Handlers)
- Installed `server-only` (`package.json`) and created `src/lib/supabase-admin.ts` with JWT + `public.admin_roles` verification, `appendAuditLog`, and rate limiting.
- Implemented `/api/health` (`GET`), `/api/revalidate` (`POST` using Next.js 16 `revalidateTag(tag, { expire: 0 })`), `/api/admin/users` (`GET`/`POST`/`PATCH`/`DELETE` with rollback & sole-superadmin/self-lockout guards), `/api/admin/audit-logs` (`GET`), and `/api/admin/storage-orphans` (`GET`/`DELETE`).

## Completed — Chunk 3 (Hybrid Server Cache, Sync Upgrade & Cross-Module Archival)
- `src/lib/content-types.ts`, `src/lib/server-content.ts`, `src/app/layout.tsx`, `src/context/content-context.tsx`: Added tagged `unstable_cache` (`content:*`, `revalidate: 3600`) hydrating `ContentProvider` with `initialData`, scoped `30s` polling to `/admin`, and wired `/api/revalidate` + `audit_logs` on authenticated mutations.
- `src/components/AcademicYearSelector.tsx`, `/team`, `/events`, `/about/achievements/projects`, `/about/achievements/highlights`, `/about/achievements/nptel`, `FestDetailTemplate`: Rolled out dynamic `2026-27`+ academic-year archive selectors and empty-future-year jump banners.
- `src/app/events/[id]/page.tsx`: Added `\u003c`-escaped Schema.org `Event` JSON-LD.

## Completed — Chunk 4 (Media Worker Pipeline, PDF Brochures, Gallery Reorder & RBAC UI)
- `src/lib/image-compression.worker.ts`, `src/lib/supabase.ts`, `src/components/admin/ImageCropperModal.tsx`: Added `validateUploadImageFile` (banning `.svg`), Web Worker `OffscreenCanvas` compression (`25 MB` cap → `1600px` WebP with main-thread fallback), `uploadBrochureFile` (`%PDF-` magic-byte check, `15 MB` cap), and `1600px` WebP cropper export.
- `src/components/admin/AdminMediaFields.tsx`, `AdminEventsTab.tsx`, `AdminFestsTab.tsx`, `AdminPeopleTabs.tsx`: Added drag/arrow gallery reordering (`GalleryBatchField` & `FestGalleries`), `PdfBrochureField`, dynamic year selectors, and ID-based team reordering across filtered year views.
- `src/components/admin/AdminLoginClient.tsx`, `AdminShell.tsx`, `AdminDashboardClient.tsx`, `AdminUsersTab.tsx`, `AdminAuditStorageTab.tsx`: Blocked Local Demo Mode in `production`, upgraded `AdminShell` to `supabase.auth.getUser()` + `public.admin_roles` verification, and added **AUDIT & STORAGE** + Superadmin-only **MANAGE ADMINS** tabs.

## Completed — Chunk 5 (CI Gate & Final Verification)
- Added `.github/workflows/ci.yml`.
- Verified on `migration`:
  - `npx --no-install tsc --noEmit` — passed (`0` errors).
  - `npx --no-install eslint .` — passed (`0` errors, `1` pre-existing warning in `src/components/TextReveal.tsx`).
  - `npm run build` — passed (`Next.js 16.4.6`, compiled and generated `28/28` static pages + dynamic/API routes).
