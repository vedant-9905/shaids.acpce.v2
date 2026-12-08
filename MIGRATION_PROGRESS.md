# SHAIDS v2.0 Migration Progress

**Branch:** `migration`  
**Reference Spec:** `V2_MIGRATION_BLUEPRINT.md`  
**Invariant Constraints:**
- Never modify the homepage (`/`: `src/app/page.tsx`, `src/components/CollapsingHeroSection.tsx`, `src/components/FeatureNarrativeSection.tsx`, `src/components/HeroImageCarousel.tsx`, `src/components/GeodesicVectorBackground.tsx`).
- Preserve the existing v2.0 dark `#02040a` / `#0e76ff` / `card-frosted` / `has-pin` UI/UX across all non-home pages.
- Skip `tsc` / `lint` / `build` between intermediate chunks unless explicitly requested; run final verification once all changes are done.

## Completed — Chunk 1 (Backend, Schema, Sync Engine, Config, SEO & Boundaries)
- `src/lib/supabase-schema.sql`: Full 12-table PostgreSQL schema, `shaids-assets` storage bucket, public-read / authenticated-write RLS policies, `display_order` columns, seed rows (`fest_galleries`, `home_config`), and `supabase_realtime` publication setup for a new Supabase project.
- `src/lib/supabase.ts`: Updated `uploadMediaFile` options (`cacheControl: '3600'`, `upsert: false`, `contentType`), enhanced `deleteMediaFile`, and added `cleanupRemovedMedia`.
- `src/lib/utils.ts`: Added `sanitizeSafeUrl`, `formatDisplayDate`, `validateOptionalUrl`, and `getErrorMessage`.
- `src/lib/use-dialog.ts`: Added accessible `useDialogBehavior` hook (scroll lock, Escape close, Tab trap, focus restore).
- `next.config.ts`: Added `lh3.googleusercontent.com`, `plus.unsplash.com`, `*.supabase.in`, and `/storage/v1/object/public/**` remote image patterns.
- `src/context/content-context.tsx`: Upgraded `ContentProvider` with `localStorage` hydration cache (`shaids_content_cache_v2`), `synced` flag, request deduplication, `BroadcastChannel` + `localStorage` cross-tab sync, `150ms`-debounced single-table realtime refresh, visibility-aware `30s` polling & `15s` throttled revalidation, `display_order` sorting, storage cleanup on updates/deletes, and unconfigured DB write guard.
- `src/lib/seo.ts`, `src/app/robots.ts`, `src/app/sitemap.ts`, `src/app/error.tsx`, `src/app/global-error.tsx`, `src/app/not-found.tsx`: Added metadata helper, crawler files, and error/404 boundaries.

## Completed — Chunk 2 (Public Sub-Routes, Modals & Global Metadata)
- `src/components/ImageLightbox.tsx`, `src/components/ShareModal.tsx`, `src/components/DetailStateCards.tsx`: Added gallery lightbox, multi-platform share dialog, and cold-load/not-found guards.
- `src/components/AboutShell.tsx`, `src/app/about/**`, `src/components/about/**`: Built full `/about/*` route hierarchy (`/about/overview`, `/about/messages`, `/about/achievements`, `/nptel`, `/highlights`, `/projects`).
- `src/components/FestDetailTemplate.tsx`, `src/app/events/**`: Consolidated fest pages, upgraded `/events` & `/events/[id]` with `ShareModal`, `ImageLightbox`, `isEventCompleted`, and URL sanitization.
- `src/app/resources/**`, `src/app/team/**`, `src/app/staff/**`: Added `/resources/[id]`, `/team/[id]` updates + `/team/individual/[id]` redirect, and `/staff` profile links + cold-load guards.
- `src/app/privacy/page.tsx`, `src/app/terms/page.tsx`, `src/components/Footer.tsx`, `src/app/layout.tsx`, `public/manifest.json`: Added legal pages, footer links, `Skip to content`, DNS preconnects, JSON-LD, and metadata template.

## Completed — Chunk 3 (Admin Auth & Full 7-Tab CMS)
- `src/app/admin/login/page.tsx`, `src/components/admin/AdminLoginClient.tsx`, `src/components/admin/AdminShell.tsx`: Implemented Supabase Auth login + 3s session race + `onAuthStateChange` + 3-minute inactivity auto-logout + Local Demo Mode fallback when unconfigured.
- `src/components/admin/ImageCropperModal.tsx`, `src/components/admin/AdminMediaFields.tsx`: Added `16:9` and `1:1` zoom/pan/rotate canvas cropper + batch multi-image gallery uploaders + accessible modal/delete confirmation dialogs.
- `src/components/admin/AdminOverviewTab.tsx`, `AdminEventsTab.tsx`, `AdminFestsTab.tsx`, `AdminAchievementsTab.tsx`, `AdminPeopleTabs.tsx`, `AdminResourcesTab.tsx`, `AdminDashboardClient.tsx`, `src/app/admin/page.tsx`: Implemented all 7 CMS tabs, drag-and-drop + arrow reordering (`team`, `staff`), URL validation, and `noindex` metadata.

## Completed — Final Verification
- Fixed TypeScript & ESLint issues across `src/app/staff/page.tsx`, `src/lib/supabase.ts`, `src/context/content-context.tsx`, `src/app/resources/[id]/page.tsx`, and `src/components/admin/ImageCropperModal.tsx`.
- Verified on branch `migration`:
  - `npx --no-install tsc --noEmit` passed (0 errors).
  - `npm run lint` passed (0 errors, 1 pre-existing `react-hooks/exhaustive-deps` warning in `src/components/TextReveal.tsx`).
  - `npm run build` passed (`Next.js 16.4.6`, compiled and generated 24/24 static pages plus dynamic routes `/events/[id]`, `/resources/[id]`, `/staff/[id]`, `/team/[id]`, `/team/individual/[id]`).
- Optional future static asset additions if desired: `public/og-image.jpg`, `public/icon-192.png`, `public/icon-512.png`, `public/images/acpce-logo-v2.png` (currently `public/manifest.json` uses `/images/shaids-logo.png`).
