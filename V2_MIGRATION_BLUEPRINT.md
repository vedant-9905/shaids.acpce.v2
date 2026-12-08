# SHAIDS Portal — v1.0 to v2.0 Functional, Data & Structural Migration Blueprint

> **Purpose of This Document**
> This blueprint captures **every functional requirement, route, data model, Supabase database/storage contract, real-time sync mechanism, admin CMS workflow, SEO configuration, and verbatim static copy** of the v1.0 SHAIDS portal so you can rebuild it as a **structural & functional replica in v2.0**.
>
> **Intentionally Excluded:** All v1.0 UI/UX styling, Tailwind classes, colors, gradients, frosted-glass treatments, typography sizes, shadows, and animation curves—because v2.0 will have its own UI/UX design system.

---

## 1. Platform Overview & Environment Setup

- **Organization:** SHAIDS — Student's Hub for Artificial Intelligence & Data Science, Department of AI & DS, A. C. Patil College of Engineering (ACPCE), Navi Mumbai, Maharashtra, India.
- **Canonical Production Domain:** `https://shaids-acpce.org` (defined in `SITE_URL` in [src/lib/seo.ts](file:///d:/Projects/shaids-website-v1.0/src/lib/seo.ts)).
- **Core Stack (v1.0 Reference):**
  - Framework: Next.js App Router (`16.4.6`), React (`19.3.0`), TypeScript
  - Database, Auth & Storage: `@supabase/supabase-js` (`^2.117.3`)
  - Utilities: `date-fns` (`^4.4.0`), `sonner` (`^2.0.8`) toast notifications, `next-themes` (`dark` default + system), `@vercel/speed-insights`

### 1.1 Environment Variables
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- **Detection Logic (`isSupabaseConfigured`):** True only if both env vars are non-empty AND `NEXT_PUBLIC_SUPABASE_URL !== 'https://your-project-ref.supabase.co'`.
- **Offline / Unconfigured Mode:** When Supabase is unconfigured:
  - Public data loads from `localStorage` cache if present (`shaids_content_cache_v2`), otherwise renders empty states (plus `DEFAULT_HOME_CONFIG` fallback images and `DEFAULT_FEST_GALLERIES`).
  - Media uploads fall back cleanly to Base64 `FileReader.readAsDataURL`.
  - Admin login falls back to a local demo session using `sessionStorage` (`shaids_admin_session`) for any valid email + password ≥ 4 characters. *(Note: write operations in `ContentProvider` intentionally block and toast `"Live Supabase Database is not configured!"` if Supabase isn't configured, except team/staff reorder which still updates local state/cache when unconfigured.)*

### 1.2 Media & Image Allowlists (`next.config.ts`)
If v2.0 continues using `next/image`, allow remote patterns for:
- `lh3.googleusercontent.com`
- `avatars.githubusercontent.com`
- `images.unsplash.com`
- `plus.unsplash.com`
- `*.supabase.co` (`/storage/v1/object/public/**`)
- `*.supabase.in` (`/storage/v1/object/public/**`)

### 1.3 Static Assets (`public/` & App Icons)
- `public/images/shaids-logo.png` — Primary SHAIDS emblem (Navbar, Hero morph, About Overview, JSON-LD logo, icon metadata)
- `public/images/acpce-logo-v2.png` — ACPCE college emblem (Navbar ACPCE button, Hero morph)
- `public/og-image.jpg` — `1200x630` OpenGraph & Twitter share preview image
- `public/manifest.json` — PWA Web App Manifest (`name: "SHAIDS — Student Hub for AI & Data Science - ACPCE"`, `short_name: "SHAIDS"`, `start_url: "/"`, `display: "standalone"`, `theme_color: "#0e0a20"`, icons `/icon-192.png`, `/icon-512.png`)
- `public/favicon.ico`, `public/icon-192.png`, `public/icon-512.png`, `public/apple-touch-icon.png` (plus `src/app/favicon.ico`, `src/app/icon.png`, `src/app/apple-icon.png`)

---

## 2. Global App Shell, Navigation & SEO Infrastructure

### 2.1 Root Layout (`RootLayout`)
Every page wraps in:
1. `<html lang="en">` + DNS prefetch/preconnect `<link>` tags for `https://images.unsplash.com` and `process.env.NEXT_PUBLIC_SUPABASE_URL`.
2. Structured Data (`application/ld+json`):
   - `@type`: `EducationalOrganization`
   - `name`: `"SHAIDS - Department of Artificial Intelligence & Data Science, ACPCE"`
   - `url`: `https://shaids-acpce.org`
   - `logo`: `https://shaids-acpce.org/images/shaids-logo.png`
   - `sameAs`: `["https://instagram.com/shaids_acpce/"]`
   - `parentOrganization`: `{ "@type": "CollegeOrUniversity", name: "A. C. Patil College of Engineering", url: "https://acpce.ac.in" }`
   - `address`: Navi Mumbai, Maharashtra, IN
   - `department`: `"Artificial Intelligence & Data Science"`
3. Context & Providers: `ThemeProvider` (`defaultTheme="dark"`, `enableSystem`), `MotionProvider`, `ContentProvider`
4. Persistent Global Chrome:
   - `<Navbar />`
   - `<main id="main-content">{children}</main>`
   - `<Footer />`
   - `<Toaster richColors position="top-right" />`
   - `<SpeedInsights />`

### 2.2 Global Navigation (`Navbar`)
- **Accessibility:** Keyboard-focusable `"Skip to content"` link pointing to `#main-content`.
- **Brand Home Link (`/`):** `/images/shaids-logo.png` + `"SHAIDS"` + tagline `"Student's Hub for AI & DS"`.
- **Primary Navigation Links (5 links):**
  1. `About` → `/about/overview` (active highlighted for any `/about*` route)
  2. `Events` → `/events`
  3. `Resources` → `/resources`
  4. `Team` → `/team`
  5. `Staff` → `/staff`
- **External Institution Link:** `/images/acpce-logo-v2.png` + `"ACPCE"` (mobile drawer: `"Visit ACPCE"`) opening `https://acpce.ac.in` in a new tab (`rel="noopener noreferrer"`).
- **Theme Switcher:** Toggle between Light / Dark / System (`ModeToggle`).
- **Mobile Drawer Behavior:**
  - Opens/closes derived from active pathname (navigating closes the menu automatically).
  - Locks `document.body.style.overflow = 'hidden'` while open.
  - Dismisses on backdrop click or `Escape` key (returning focus to menu toggle button).

### 2.3 Global Footer (`Footer`)
- **Left Column:**
  - Brand heading (`SHAIDS`) linking to `/`
  - Tagline: `"Student's Hub for AI & DS at ACPCE. Innovating the Future."`
  - Subtle link: `"Admin Panel"` → `/admin`
- **Center Column (Social Nav):**
  - Instagram link (`https://instagram.com/shaids_acpce/`, `target="_blank"`, `aria-label="SHAIDS on Instagram"`)
- **Right Column (Legal & Attribution):**
  - `"© <currentYear> Vedant Mahamunkar. All rights reserved."`
  - `"Developed for SHAIDS — Dept. of AI & DS, ACPCE."`
  - Links: `"Privacy Policy"` (`/privacy`) · `"Terms of Use"` (`/terms`)

### 2.4 Crawling, Indexing, Sitemap & Error Boundaries
- **`src/app/robots.ts`:** `userAgent: '*'`, `allow: '/'`, `disallow: ['/admin', '/admin/', '/api/']`, sitemap `'https://shaids-acpce.org/sitemap.xml'`.
- **`src/app/sitemap.ts`:** Exposes 17 routes under `https://shaids-acpce.org`:
  - `''` (`weekly`, priority `1.0`)
  - `/events` (`weekly`, priority `0.9`)
  - `/events/fests/vectors`, `/events/fests/kurukshetra`, `/events/fests/rhythms` (`monthly`, priority `0.9`)
  - `/about`, `/about/overview`, `/about/messages`, `/about/achievements`, `/about/achievements/highlights`, `/about/achievements/nptel`, `/about/achievements/projects`, `/resources`, `/team`, `/staff`, `/privacy`, `/terms` (`monthly`, priority `0.8`)
- **`error.tsx` (Route Error Boundary):** Displays `"Something Went Wrong"`, `"Try Again"` (`reset()`), and `"Back to Home"` (`/`).
- **`global-error.tsx` (Root Error Boundary):** Standalone `<html>`/`<body>` fallback with `"Application Error"`, `"Reload Application"` (`reset()`), and `"Home"` (`/`).
- **`not-found.tsx` (404 Page):** `robots: { index: false, follow: false }`, title `'404 — Page Not Found'`, CTAs `"Return to Home"` (`/`) and `"Browse Events"` (`/events`).

### 2.5 Route-by-Route SEO Metadata Table
Title template in `RootLayout`: `%s | SHAIDS ACPCE` (Default: `"SHAIDS | Student Hub for AI & Data Science - ACPCE"`). Every route except `/` and `/admin*` uses `buildPageMetadata(...)` setting canonical `alternates.canonical`, `openGraph`, and `twitter` (`summary_large_image`, `/og-image.jpg` `1200x630`):

| Route | Metadata Title | Path / Notes |
|---|---|---|
| `/` | Uses Root Default | Canonical `/` |
| `/about` | Redirects server-side | `redirect('/about/overview')` |
| `/about/overview` | `Department Overview` | `/about/overview` (`AboutLayout` provides fallback metadata) |
| `/about/messages` | `Leadership Messages` | `/about/messages` |
| `/about/achievements` | `Achievements & Academic Toppers` | `/about/achievements` |
| `/about/achievements/nptel` | `NPTEL Elite Certifications` | `/about/achievements/nptel` |
| `/about/achievements/highlights` | `Department Accolades & Highlights` | `/about/achievements/highlights` |
| `/about/achievements/projects` | `Best Capstone Projects & Innovations` | `/about/achievements/projects` |
| `/events` | `Events & Workshops` | `/events` |
| `/events/[id]` | `Event Details` | `/events/${id}` |
| `/events/fests/vectors` | `VECTORS 2026 \| Flagship Technical Fest` | `/events/fests/vectors` |
| `/events/fests/kurukshetra` | `KURUKSHETRA 2026 \| Annual Sports Fest` | `/events/fests/kurukshetra` |
| `/events/fests/rhythms` | `RHYTHMS 2026 \| Annual Cultural Fest` | `/events/fests/rhythms` |
| `/resources` | `Student Resources & Study Materials` | `/resources` |
| `/resources/[id]` | `Resource Details` | `/resources/${id}` |
| `/team` | `Student Committee` | `/team` |
| `/team/[id]` | `Team Member Profile` | `/team/${id}` |
| `/team/individual/[id]` | `Student Profile` | `/team/individual/${id}` |
| `/staff` | `Faculty & Staff Directory` | `/staff` |
| `/staff/[id]` | `Faculty Profile` | `/staff/${id}` |
| `/privacy` | `Privacy Policy` | `/privacy` |
| `/terms` | `Terms of Use` | `/terms` |
| `/admin`, `/admin/login` | `Admin Portal` | `robots: { index: false, follow: false }` |

---

## 3. Supabase Database, Storage & Data Sync Architecture

### 3.1 PostgreSQL Schema (12 Tables — `src/lib/supabase-schema.sql`)
Extensions enabled: `"uuid-ossp"`, `"pgcrypto"`. All `UUID` primary keys default to `gen_random_uuid()`.

1. **`public.events`**
   - `id` UUID PK
   - `title` TEXT NOT NULL
   - `description` TEXT NOT NULL
   - `long_description` TEXT
   - `date` TEXT NOT NULL *(ISO date `"YYYY-MM-DD"` recommended for expiry parsing)*
   - `end_date` TEXT
   - `time` TEXT
   - `location` TEXT NOT NULL
   - `image_url` TEXT
   - `type` TEXT DEFAULT `'Workshop'`
   - `category` TEXT DEFAULT `'Technical Event'`
   - `organizer` TEXT DEFAULT `'SHAIDS Core Team'`
   - `brochure_url` TEXT
   - `registration_url` TEXT
   - `has_registration` BOOLEAN DEFAULT `true`
   - `is_past` BOOLEAN DEFAULT `false`
   - `academic_year` TEXT DEFAULT `'2026-27'` *(TS property: `academicYear`)*
   - `gallery_images` TEXT[] DEFAULT `'{}'`
   - `created_at` TIMESTAMPTZ DEFAULT `NOW()`
   - *Query Order:* `created_at DESC`

2. **`public.team`**
   - `id` UUID PK
   - `name` TEXT NOT NULL
   - `role` TEXT NOT NULL
   - `category` TEXT DEFAULT `'Core Office Bearers'` *(Note: `saveTeamMember` & `reorderTeamMembers` fall back to `'Core Committee'`)*
   - `image_url` TEXT
   - `github` TEXT, `linkedin` TEXT, `instagram` TEXT, `email` TEXT, `bio` TEXT
   - `graduation_year` TEXT
   - `academic_year` TEXT DEFAULT `'2026-27'` *(TS: `academicYear`)*
   - `skills` TEXT[] DEFAULT `'{}'`
   - `achievements` TEXT[] DEFAULT `'{}'`
   - `created_at` TIMESTAMPTZ DEFAULT `NOW()`
   - *Query Order:* `created_at ASC` *(Client re-sorts ascending by `created_at`; Admin reorder overwrites `created_at` sequentially!)*

3. **`public.staff`**
   - `id` UUID PK
   - `name` TEXT NOT NULL
   - `designation` TEXT NOT NULL
   - `department` TEXT DEFAULT `'Artificial Intelligence & Data Science'`
   - `qualification` TEXT
   - `expertise` TEXT[] DEFAULT `'{}'`
   - `email` TEXT, `image_url` TEXT, `bio` TEXT
   - `created_at` TIMESTAMPTZ DEFAULT `NOW()`
   - *Query Order:* `created_at ASC` *(Admin reorder overwrites `created_at` sequentially!)*

4. **`public.resources`**
   - `id` UUID PK
   - `title` TEXT NOT NULL
   - `description` TEXT NOT NULL
   - `category` TEXT NOT NULL
   - `link` TEXT NOT NULL
   - `tags` TEXT[] DEFAULT `'{}'`
   - `author` TEXT DEFAULT `'SHAIDS Technical Team'`
   - `created_at` TIMESTAMPTZ DEFAULT `NOW()`
   - *Query Order:* `created_at DESC`

5. **`public.projects`**
   - `id` UUID PK
   - `title` TEXT NOT NULL
   - `category` TEXT NOT NULL
   - `abstract` TEXT NOT NULL
   - `team` TEXT[] DEFAULT `'{}'`
   - `advisor` TEXT NOT NULL
   - `tech_stack` TEXT[] DEFAULT `'{}'` *(TS: `techStack`)*
   - `image` TEXT
   - `gallery` TEXT[] DEFAULT `'{}'`
   - `academic_year` TEXT DEFAULT `'2026-27'` *(TS: `academicYear`)*
   - `github` TEXT, `demo` TEXT
   - `created_at` TIMESTAMPTZ DEFAULT `NOW()`
   - *Query Order:* `created_at DESC`

6. **`public.nptel`**
   - `id` UUID PK
   - `name` TEXT NOT NULL
   - `course` TEXT NOT NULL
   - `cert` TEXT NOT NULL
   - `score` TEXT NOT NULL
   - `year` TEXT NOT NULL *(Used for class/batch e.g. `'TE AI & DS'` or `'Faculty Member'`)*
   - `academic_year` TEXT DEFAULT `'2026-27'` *(TS: `academicYear`)*
   - `is_faculty` BOOLEAN DEFAULT `false` *(TS: `isFaculty`)*
   - `created_at` TIMESTAMPTZ DEFAULT `NOW()`
   - *Query Order:* `created_at DESC`

7. **`public.highlights`**
   - `id` UUID PK
   - `title` TEXT NOT NULL
   - `category` TEXT NOT NULL
   - `team` TEXT NOT NULL
   - `location` TEXT NOT NULL
   - `date` TEXT NOT NULL
   - `description` TEXT NOT NULL
   - `achievement` TEXT
   - `image` TEXT
   - `gallery` TEXT[] DEFAULT `'{}'`
   - `academic_year` TEXT DEFAULT `'2026-27'` *(TS: `academicYear`)*
   - `created_at` TIMESTAMPTZ DEFAULT `NOW()`
   - *Query Order:* `created_at DESC`

8. **`public.fest_sub_events`**
   - `id` UUID PK
   - `fest_id` TEXT NOT NULL *(TS: `festId` — `'vectors' | 'kurukshetra' | 'rhythms'`)*
   - `title` TEXT NOT NULL
   - `organizer` TEXT NOT NULL
   - `winner` TEXT NOT NULL
   - `runner_up` TEXT NOT NULL *(TS: `runnerUp`)*
   - `desc_text` TEXT NOT NULL *(TS: `desc`)*
   - `detailed_info` TEXT *(TS: `detailedInfo`)*
   - `image` TEXT
   - `academic_year` TEXT DEFAULT `'2026-27'` *(TS: `academicYear`)*
   - `event_gallery` TEXT[] DEFAULT `'{}'` *(TS: `eventGallery`)*
   - `created_at` TIMESTAMPTZ DEFAULT `NOW()`
   - *Query Order:* `created_at DESC`

9. **`public.fest_galleries`**
   - `id` TEXT PK *(`'vectors'`, `'kurukshetra'`, `'rhythms'`)*
   - `gallery` TEXT[] DEFAULT `'{}'`
   - `updated_at` TIMESTAMPTZ DEFAULT `NOW()`
   - *Seeded with empty arrays for `'vectors'`, `'kurukshetra'`, `'rhythms'`.*

10. **`public.toppers`**
    - `id` UUID PK
    - `sem_type` TEXT NOT NULL *(TS: `semType` — `'Odd' | 'Even'`)*
    - `year_batch` TEXT NOT NULL *(TS: `yearBatch` — `'SE' | 'TE' | 'BE'`)*
    - `rank` TEXT NOT NULL
    - `name` TEXT NOT NULL
    - `sgpa` TEXT NOT NULL
    - `created_at` TIMESTAMPTZ DEFAULT `NOW()`
    - *Query Order:* `created_at ASC`

11. **`public.domain_awards`**
    - `id` UUID PK
    - `title` TEXT NOT NULL
    - `recipient` TEXT NOT NULL
    - `domain` TEXT NOT NULL
    - `created_at` TIMESTAMPTZ DEFAULT `NOW()`
    - *Query Order:* `created_at ASC`

12. **`public.home_config`**
    - `id` TEXT PK DEFAULT `'default'`
    - `hero_headline` TEXT, `hero_subtitle` TEXT, `announcement_text` TEXT, `about_text` TEXT
    - `stat_members` TEXT, `stat_events` TEXT, `stat_workshops` TEXT
    - `image_events` TEXT, `image_team` TEXT, `image_resources` TEXT, `image_staff` TEXT
    - `updated_at` TIMESTAMPTZ DEFAULT `NOW()`
    - *Query:* `order('updated_at', { ascending: false }).limit(1)`; writes always upsert `id: 'default'` and attempt deleting any legacy `id = 'main'` row.

### 3.2 Supabase Storage Bucket & Media Lifecycle
- **Bucket Name:** `shaids-assets` (`public = true`)
- **Upload Behavior (`uploadMediaFile`):**
  - Path: `uploads/${Date.now()}_${random7}.ext`
  - Options: `cacheControl: '3600'`, `upsert: false`, passes `contentType: file.type || undefined`
  - Returns the bucket's public URL (`getPublicUrl`).
  - Fallback when Supabase unconfigured: converts `File` to Base64 Data URL via `FileReader`.
- **Automatic Storage Cleanup (`deleteMediaFile`):**
  - Only runs **after** DB upsert/delete succeeds!
  - Parses URLs containing `/storage/v1/object/public/shaids-assets/`, URL-decodes the relative path (stripping query params), and removes the file via `supabase.storage.from('shaids-assets').remove([filePath])`.
  - Ignores external URLs (e.g., Unsplash) without error.
  - Applied whenever a banner/photo/brochure URL changes on update, photos are removed from a gallery array, or an entire entity record is deleted.

### 3.3 Client State, Caching & Multi-Layer Real-Time Sync (`ContentProvider`)
1. **Instant Hydration Cache:** Reads `localStorage.getItem('shaids_content_cache_v2')` on mount to render immediately with `loading = false` before network fetch resolves, then writes back every live fetch/mutation snapshot via `patchCacheSnapshot`.
2. **Request Deduplication:** `inFlightRefreshPromise` prevents overlapping `refreshContent()` calls across all 12 tables.
3. **Cross-Tab Same-Browser Sync:**
   - Broadcasts messages (`SYNC_REFRESH`, `PATCH` with table/eventType/item/id, `SET_STATE` with table/data) on `BroadcastChannel('shaids-live-sync')`.
   - Falls back to writing `localStorage.setItem('shaids_live_signal', JSON.stringify({ ...message, ts: Date.now() }))` and listening to `window`'s `storage` event.
4. **Supabase Realtime WebSockets:**
   - Subscribes to channel `'shaids-realtime-ultra'` listening for `postgres_changes` (`event: '*', schema: 'public'`).
   - Immediately calls `applyRealtimePatch` in memory, then triggers a `150ms`-debounced `refreshSingleTable(tableName)` (re-querying only that 1 table instead of all 12).
5. **Adaptive Heartbeat & Focus Revalidation:**
   - Throttled at `15,000ms` (`lastCheckTime`) on `window.focus`, `window.online`, and `document.visibilitychange` (when becoming visible).
   - Polling interval (`30,000ms`) runs **only while the tab is visible** (`!document.hidden`) and is cleared when hidden to save battery/network.

### 3.4 Shared Functional Utilities
- **`sanitizeSafeUrl(url)` (`src/lib/utils.ts`):** Trims string; permits `/...` (blocking `//` protocol-relative URLs), `https://`, `http://`, and `mailto:`; returns `undefined` for `javascript:`, `data:`, or malformed schemes.
- **`formatDisplayDate(dateStr, endDateStr?, pattern = "MMM d, yyyy")` (`src/lib/utils.ts`):** Formats ISO dates (`YYYY-MM-DD...`) using `date-fns`; returns `"Date TBA"` if empty; preserves non-ISO freeform strings intact (e.g., `"2026"`); joins distinct start/end dates with ` – `.
- **`isEventCompleted(event)` (`src/context/content-context.tsx`):** Returns `true` if `event.is_past` is true OR `Date.now() > new Date((event.end_date || event.date) + 'T23:59:59').getTime()`. Returns `false` if `!event.date` or unparseable.
- **`useDialogBehavior(isOpen, onClose, containerRef)` (`src/lib/use-dialog.ts`):**
  - Locks `document.body.style.overflow = 'hidden'`.
  - Captures `document.activeElement` and restores focus when closed.
  - Auto-focuses first focusable element inside modal (`requestAnimationFrame`).
  - Handles `Escape` key to close and traps `Tab`/`Shift+Tab` focus cycling within visible focusable children.

---

## 4. Public Routes: Structure, Functionality & Static Copy

### 4.1 Landing Page (`/`)
Composed of three sequential sections:

1. **Hero (`src/components/home/hero.tsx`)**
   - Headline (`<h1>`): `"Innovating Intelligence"`
   - Description paragraph: *"The official student community of **Department of Artificial Intelligence & Data Science at ACPCE**. We are the bridge between academic theory and the cutting-edge reality of **AI & Data Science.**"*
   - Interactive Logo Showcase (`LogoMorph`, rendered below headline on mobile and right column on desktop):
     - Alternates between `/images/shaids-logo.png` (`5000ms`) and `/images/acpce-logo-v2.png` (`4000ms`), pausing when tab is hidden (`visibilitychange`) and disabling rotation if `prefers-reduced-motion` is active. Preloads both logos hidden in DOM.

2. **About Preview (`src/components/home/about.tsx`)**
   - Heading (`<h2>`): `"About SHAIDS"`
   - Intro paragraph: *"SHAIDS is the vibrant heart of Department of Artificial Intelligence and Data Science at ACPCE. We bridge the gap between academic learning and industry demands."*
   - 3 Value Pillar Cards:
     1. **Community Driven:** *"Built by students, for students. We foster a collaborative environment where knowledge is shared freely."*
     2. **Innovation First:** *"From Generative AI to Big Data, we explore the cutting edge of technology through hands-on projects."*
     3. **Excellence:** *"Participate in seminars, webinars, workshops, and competitions to hone your skills and showcase your talent."*
   - CTA Button: `"Learn more about us"` → `/about/overview`.

3. **Feature Showcase (`src/components/home/feature-showcase.tsx`)**
   - Reads `homeConfig` from `ContentProvider`; alternates left/right row orientation across 4 cards:
     1. **Explore Events** (`/events`, CTA `"Explore events"`) — *"Stay updated with the latest news, events, and activities. From coding competitions to expert seminars, there's something for everyone."* | Image: `homeConfig.image_events` (fallback `https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80`)
     2. **Meet the Team** (`/team`, CTA `"Meet the team"`) — *"Get to know the passionate students driving SHAIDS forward. Our core committee works tirelessly to bring you the best opportunities."* | Image: `homeConfig.image_team` (fallback `https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&q=80`)
     3. **Curated Resources** (`/resources`, CTA `"Explore resources"`) — *"Access a treasure trove of learning materials. Start your journey with our hand-picked roadmaps, notes, and tools for AI & Data Science."* | Image: `homeConfig.image_resources` (fallback `https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=1200&q=80`)
     4. **Faculty & Staff** (`/staff`, CTA `"Meet our faculty"`) — *"Guided by wisdom, fueled by passion. Meet the mentors and faculty advisors who support and steer our vision towards excellence."* | Image: `homeConfig.image_staff` (fallback `https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1200&q=80`)

---

### 4.2 About Department Section (`/about*`)
- `/about` immediately performs a server-side `redirect('/about/overview')`.
- Shared Layout (`src/app/(public)/about/layout.tsx`) wraps all `/about/*` child routes:
  - **Shared Banner Heading (`AboutBannerHeading`):** `"Department of Artificial Intelligence & Data Science"` (renders as `<h1>` on `/about/overview` and `/about/messages`, or `<p>` on `/about/achievements*` so every route maintains strictly one `<h1>`).
  - **Subtitle:** *"Empowering students through academic excellence, innovation, and industry leadership."*
  - **3 Navigation Tabs (`AboutNavigationTabs`):**
    1. `Department Overview` → `/about/overview`
    2. `Leadership Messages` → `/about/messages`
    3. `Achievements & Toppers` → `/about/achievements` (stays active for any `/about/achievements/*` sub-route)

#### 4.2.1 Department Overview (`/about/overview`)
All content is static in `AboutOverviewClient`:
- **About Department Banner** + `/images/shaids-logo.png`:
  - *"The Department of Artificial Intelligence & Data Science (AI&DS) was established in **2021** with an initial intake of 60 students. In recognition of the growing demand for AI professionals and the department's steady academic progress, the intake was expanded to **120 students** from the Academic Year **2024–25**."*
  - *"The department is committed to providing quality education in Artificial Intelligence, Machine Learning, Data Science, Deep Learning, Computer Vision, and emerging technologies through an industry-oriented curriculum that combines strong theoretical foundations with practical learning."*
  - *"Supported by modern laboratories and a team of qualified, dedicated faculty members, the department fosters innovation, research, technical excellence, and holistic student development. Students actively participate in projects, internships, workshops, seminars, hackathons, coding competitions, certification programs, and research activities."*
- **Department Vision:** *"To develop professionals in Artificial Intelligence & Data Science Engineering who are socially responsible to meet the needs of society and industries."*
- **Department Mission (3 Bullets):**
  1. *"To offer a strong base knowledge through theory, hands-on lab experience, and the use of the latest technology."*
  2. *"To offer a platform for engaging with professionals from the industry."*
  3. *"To inculcate social awareness through co-curricular and extracurricular activities."*
- **Core Technical Domains (4 Cards):**
  1. `Machine Learning & Neural Networks` — Supervised, unsupervised, reinforcement learning algorithms, neural network design, and automated MLOps pipelines.
  2. `Big Data & Cloud Infrastructure` — Distributed computing architectures, high-performance data engineering, and enterprise cloud data pipelines.
  3. `Natural Language Processing & GenAI` — Transformer architectures, large language models (LLMs), semantic analysis, and conversational AI agents.
  4. `Computer Vision & Edge Computing` — Real-time image classification, object detection (YOLOv8), pose estimation, and micro-controller edge deployment.
- **Program Educational Objectives (PEOs):**
  - `PEO 1` (`Lifelong Learning & Technological Adaptation`): *"To engage in lifelong learning adapt with rapidly changing technologies in the field of Artificial Intelligence & Data Science."*
  - `PEO 2` (`Effective Teamwork & Ethical Responsibility`): *"To work effectively in team and exhibit ethical responsibilities."*
  - `PEO 3` (`Multidisciplinary AI Systems Implementation`): *"To enhance proficiency across multidisciplinary domains of engineering for the effective implementation of AI systems."*
- **Program Specific Outcomes (PSOs):**
  - `PSO 1` (`Programming Science & Data Insights`): *"Exhibit proficiency of programming science, and security while extracting insights from the principles of Artificial Intelligence and Data science."*
  - `PSO 2` (`Engineering Practices & System Enhancement`): *"Apply professional engineering practices, development, implementation and enhancement in AI systems."*

#### 4.2.2 Leadership Messages (`/about/messages`)
Static 4-card directory (`AboutMessagesClient`):
1. **Dr. Sawata R. Deore** | Badge: `Institutional Leadership` | Title: `Principal's Message` | Role: `Principal, ACPCE (BE, ME, PhD Tech.)`
   - Photo: `https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80`
   - Quote: *"Our Main Aim is to Create, Nurture and Shape Technical Professionals with Skills to face the ever changing social, economical and technical landscape of our country. We provide high-end undergraduate Education and Research Opportunities in new Frontiers of Engineering and Technology. We provide opportunities for Students to Interact with Experts from the Industry through Guest Lectures, Industrial Visits and Vocational Training (Internships). We have excellent Faculty, State-of-the-art infrastructure and Laboratories. Spacious campus, digital library and peaceful atmosphere ensures that learning becomes a wonderful Experience."*
2. **Mrs. Shilpali Bansu** | Badge: `Academic Leadership` | Title: `Head of Department (HoD) Message` | Role: `Head of Department & Assistant Professor, AI & DS`
   - Photo: `https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80`
   - Quote: *"Welcome to the Department of Artificial Intelligence and Data Science at A. C. Patil College of Engineering. Our department is dedicated to nurturing innovative thinkers, skilled data engineers, and ethical AI professionals. Through cutting-edge laboratory training, industry collaborations, research publications, and annual publications like our departmental magazine SIGMOID, we showcase the remarkable achievements and technical excellence of our students and faculty. I invite you to explore our vibrant department and join us in shaping a smarter, data-driven future."*
3. **Mihir Gosavi** | Badge: `Student President` | Title: `Student Committee President's Message` | Role: `President, SHAIDS Student Committee`
   - Photo: `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80`
   - Quote: *"Leading the SHAIDS student body has been an incredible journey. Our objective is to build an inspiring platform for technical excellence, research collaborations, hackathons, and vibrant events like Vectors, Kurukshetra, and Rhythms."*
4. **Tanay Kotian** | Badge: `Student Vice President` | Title: `Student Committee Vice President's Message` | Role: `Vice-President, SHAIDS Student Committee`
   - Photo: `https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80`
   - Quote: *"As Vice President, my focus was on seamless event execution, workshop organization, and fostering student welfare across all batches in AI & DS."*

#### 4.2.3 Achievements Hub (`/about/achievements`)
- **Header (`<h1>`):** `Excellence & Achievements Hub` + badge `Department Accolades` + description *"Celebrating academic toppers, flagship college fests, national competition highlights, and student capstone innovation."*
- **Section 1 — Annual Flagship Fests & Technical Arenas (3 Portal Cards):**
  1. `VECTORS 2026` (`Annual Technical Fest`) → `/events/fests/vectors`
  2. `KURUKSHETRA 2026` (`Annual Sports Fest`) → `/events/fests/kurukshetra`
  3. `RHYTHMS 2026` (`Annual Cultural Fest`) → `/events/fests/rhythms`
- **Section 2 — Department Achievement Portals (3 Sub-Route Cards):**
  1. `NPTEL Certifications` (`SWAYAM NPTEL`) → `/about/achievements/nptel`
  2. `National & Intercollegiate Highlights` (`Competition Victories`) → `/about/achievements/highlights`
  3. `Best Capstone Projects` (`Student Innovations`) → `/about/achievements/projects`
- **Section 3 — Academic Toppers (Dynamic from `toppers` table):**
  - Semester dropdown filter (`Even` default vs `Odd`):
    - `Even`: `"Even Semester (Sem IV, VI, VIII)"` → 3 batch cards: `SE (Second Year)` / `Sem IV (Even Semester)`, `TE (Third Year)` / `Sem VI (Even Semester)`, `BE (Final Year)` / `Sem VIII (Even Semester)`
    - `Odd`: `"Odd Semester (Sem III, V, VII)"` → 3 batch cards: `SE (Second Year)` / `Sem III (Odd Semester)`, `TE (Third Year)` / `Sem V (Odd Semester)`, `BE (Final Year)` / `Sem VII (Odd Semester)`
  - Each row shows `name`, `rank`, and `sgpa`.
  - Empty batch fallback: `"Topper list updating soon."`
- **Section 4 — Student Domain Excellence Awards (Dynamic from `domainAwards` table):**
  - Entire section renders **only when `domainAwards.length > 0`**.
  - Each card shows `domain`, `recipient`, and `title`.

#### 4.2.4 NPTEL Certifications (`/about/achievements/nptel`)
- Back link → `/about/achievements`.
- Header: badge `SWAYAM NPTEL`, title `NPTEL Elite Certifications`, subtitle *"SWAYAM NPTEL National Level Certifications earned by our students and faculty members."*
- Splits `nptel` array by `item.isFaculty`:
  - **Student NPTEL Achievers** (`!isFaculty`): shows `name`, `year`, `Course: {course}`. Empty fallback: `"No student certification records recorded yet."`
  - **Faculty NPTEL Achievers** (`isFaculty`): section rendered **only when `facultyAchievers.length > 0`**; shows `name`, `year || 'Faculty Member'`, `Course: {course}`. *(Note: DB columns `cert` and `score` are stored in Admin/DB but not rendered in v1.0 public cards.)*

#### 4.2.5 Department Highlights (`/about/achievements/highlights`)
- Back link → `/about/achievements`.
- Header: badge `Department Accolades`, title `National & Intercollegiate Highlights`, subtitle *"Celebrating national hackathon victories, intercollegiate technical trophies, and high-impact research publications."*
- Empty state: `"Departmental accolades and competition highlights are currently being updated."`
- **Highlight Card:**
  - Clickable banner image (`item.image`) opening `ImageLightbox([item.image, ...(item.gallery || [])], 0)` + `category` pill.
  - Conditional `achievement` award ribbon.
  - `title`, `description` (truncated), `team`, `location`, `formatDisplayDate(date)`.
  - Button `"View Full Details & Gallery"` → opens accessible Dialog Modal.
- **Highlight Detail Modal (`useDialogBehavior`):** Shows `category`, conditional `achievement` pill, `title`, full `description`, 2-column meta box (`Award / Placement`: `achievement || 'Recognition'`, `Team / Contributors`: `team`), `location`, `formatDisplayDate(date)`, and `Accolade Snapshots` grid (`gallery` thumbnails opening `ImageLightbox`).

#### 4.2.6 Best Capstone Projects (`/about/achievements/projects`)
- Back link → `/about/achievements`.
- Header: badge `Capstone & Innovation Showcase`, title `Best Capstone Projects`, subtitle *"Showcasing outstanding final-year capstones, research prototypes, and award-winning student innovations."*
- Empty state: `"Capstone project showcase records are currently being updated."`
- **Project Card:**
  - Clickable banner image opening `ImageLightbox([proj.image, ...(proj.gallery || [])], 0)` + `category` tag.
  - `title`, `abstract` (truncated), `techStack` badges, `team` comma-joined, `"View Full Details & Gallery"` CTA button.
- **Project Detail Modal (`useDialogBehavior`):** Displays `category`, `title`, full `abstract`, `Team Members` (fallback `'SHAIDS Students'`), `Faculty Advisor`, `Technologies Used` tags, sanitized external links (`Repository` from `github`, `Live Demo` from `demo`), and `Project Snapshots` grid (`gallery` → `ImageLightbox`).

---

### 4.3 Events & Flagship Fests (`/events`, `/events/[id]`, `/events/fests/*`)

#### 4.3.1 Events Listing (`/events`)
- Header: `Community Events` — *"Explore upcoming workshops, hackathons, industrial visits, and departmental fests."*
- **Category Filter Pills (`selectedCategory`):**
  - `'All'` (`All Events`): shows all `events` records
  - `'Technical Event'`: matches `e.category === 'Technical Event' || e.type === 'Workshop' || e.type === 'Seminar' || e.type === 'Hackathon' || !e.category`
  - `'Non-Technical Event'`: matches `e.category === 'Non-Technical Event' || e.type === 'Cultural'`
  - `'Industrial Visit'`: matches `e.category === 'Industrial Visit' || e.type === 'Industrial Visit'`
- **Annual Flagship Fests Grid (Always Shown Above Filtered Events):**
  1. `VECTORS 2026` (`Technical Fest`) — *"AI Hackathons, CodeSprint, Project Expo & Tech Papers."* → `/events/fests/vectors`
  2. `KURUKSHETRA 2026` (`Sports Fest`) — *"Cricket, Football, Turf Leagues & Track Events."* → `/events/fests/kurukshetra`
  3. `RHYTHMS 2026` (`Cultural Fest`) — *"Dance, Battle of Bands, Fashion Parade & Nukkad Natak."* → `/events/fests/rhythms`
- **Time-Status Split of Filtered Events (`isEventCompleted(e)`):**
  - `Upcoming & Live Events` (with live count badge): rendered only if count > 0; passes `isPast={false}` and `has_registration={evt.has_registration}`.
  - `Past Event Highlights` (with count badge): rendered only if count > 0; forces `isPast={true}` and `has_registration={false}`.
  - Empty filter state: `'No events found in "{selectedCategory}" at this time.'`
- **`EventCard` Behavior:**
  - Clickable poster/title/`Details` CTA linking to `/events/${id}`.
  - Shows `type` badge, `formatDisplayDate(date, end_date)`, `location`, `title`, `description`.
  - When `has_registration && !isPast`: shows second CTA button `"Register"` linking to external `sanitizeSafeUrl(registration_url)` if valid URL is set, otherwise internal `/events/${id}`.

#### 4.3.2 Event Detail Page (`/events/[id]`)
- **Cold-Load Guard:** Renders `DetailLoadingState("Loading event details...")` if `!event && (loading || !synced)`; renders `"Event Not Found"` with `"Back to Events"` link (`/events`) once synced if still missing.
- **Left Main Column:**
  - Poster image (`image_url` or calendar fallback) + `type` badge + optional `category` badge.
  - `title` (`<h1>`), `formatDisplayDate(date, end_date, 'MMMM d, yyyy')`, optional `time`, `location`.
  - **About the Event:** `long_description || description` (`whitespace-pre-wrap`) + optional `Organized by: {organizer}`.
  - **Event Brochure Card (Conditional on `sanitizeSafeUrl(event.brochure_url)`):** Download CTA opening `safeBrochureUrl` in new tab.
  - **Event Snapshot Gallery (Conditional on `gallery_images.length > 0`):** Active preview image + horizontal clickable thumbnail selector updating `activeGalleryIndex`.
- **Right Sticky Sidebar (Registration & Share):**
  - Status text:
    - If `event.is_past`: `"Event Concluded"` — *"This event has concluded. Stay tuned for future editions."*
    - Else if `event.has_registration`: `"Open for Registrations"` — *"Limited slots available. Secure your spot now to confirm participation."*
      - Shows active external button `"Register Online"` if `sanitizeSafeUrl(event.registration_url)` exists, OR disabled `"Registration Link Opening Soon"` button if empty/invalid.
    - Else: `"Open Entry"` — *"Free admission for all ACPCE students. No pre-registration required."*
  - `"Share Event Details"` button opening **`ShareModal`**:
    - Dialog (`useDialogBehavior`), generates WhatsApp (`api.whatsapp.com/send`), LinkedIn (`linkedin.com/sharing/share-offsite`), X/Twitter (`twitter.com/intent/tweet`), Instagram (copies caption + URL to clipboard with toast), direct URL copy button, and conditional native Web Share API (`navigator.share`) when supported.

#### 4.3.3 Flagship Fest Detail Pages (`/events/fests/vectors`, `kurukshetra`, `rhythms`)
All 3 share `FestDetailTemplate` parameterized by `FestDetailConfig`:
- **Per-Fest Static Config:**
  - `vectors`: `VECTORS 2026` | Badge: `College Flagship Technical Fest` | Location: `ACPCE Campus Auditorium & Labs` | Participants: `500+ Participants` | Desc: *"The premier college-wide Technical Symposium. Featuring AI & DS Departmental events, competitive coding arenas, model deployments, and innovation exhibitions."*
  - `kurukshetra`: `KURUKSHETRA 2026` | Badge: `Annual Flagship Sports Fest` | Location: `College Sports Ground & Turf` | Participants: `400+ Athletes` | Desc: *"The ultimate battleground of athletic spirit, team strategy, box cricket leagues, and competitive e-sports arenas."*
  - `rhythms`: `RHYTHMS 2026` | Badge: `Annual Flagship Cultural Fest` | Location: `Main Campus Open Amphitheater` | Participants: `1000+ Attendees` | Desc: *"The annual grand celebration of music, dance, theater, fashion runway, and artistic talent."*
- **Dynamic Sections:**
  1. Back to Events link (`/events`) + Banner.
  2. **Departmental Sub-Events Grid:** Filters `festSubEvents.filter(e => e.festId === config.festId)`. Each card has clickable poster (opens `ImageLightbox([evt.image, ...evt.eventGallery], 0)`), `title`, `desc`, `Winner`, `Runner-Up`, `Organizers`, and `"View Event Info & Gallery"` button opening sub-event detail modal (`detailedInfo || desc` + winner/runnerUp + clickable snapshot gallery opening `ImageLightbox`). Empty fallback displays fest-specific notice.
  3. **Fest Photo Gallery Marquee (`FestGalleryMarquee`):** Reads `festGalleries[config.festId]`, displays photo count (`"{N} Photos"`), infinitely scrolls tripled photo array cleanly (pauses on focus-within), clicking any photo opens `ImageLightbox(gallery, originalIndex)`.

---

### 4.4 Resources (`/resources`, `/resources/[id]`)
- **Listing (`/resources`):**
  - Header: badge `Knowledge Base`, title `Student Resources`, subtitle *"Curated tools, lecture notes, lab manuals, and roadmaps to help you ace your exams and accelerate your build journey in AI & DS."*
  - Grid of `ResourceCard`s: category-mapped icon (`roadmap` → Map, `manual`/`paper` → BookOpen, `notes` → Layers, default → FileText), category badge, `title`, `description`, optional `Shared by: {author}`, and CTA linking **directly to `sanitizeSafeUrl(link)`** (`"Open Resource"` for `http/https`, `"Download File"` for `/` paths, or disabled `"Link Unavailable"`). *(Note: `/resources` cards open the external link directly rather than linking to `/resources/[id]`.)*
  - Empty fallback: `"Knowledge Base Synchronizing — Curated notes, manuals, and academic roadmaps are currently being prepared for download. Check back shortly!"`
- **Detail Route (`/resources/[id]`):**
  - Cold-load guard + `"Resource Not Found"` → `/resources`.
  - Displays icon (`roadmap` → Compass, `manual`/`paper` → BookOpen, `tool` → Wrench, default → FileText), `category`, external badge, `title`, `description`, `Curated by: {author}`, `#tag` badges, verified CTA banner (`Open Link` vs `Download File`), sidebar CTA (`Visit Source` / `Access File` / `Source Under Review`), and `"Share Link"` button (copies `window.location.href` to clipboard with toast).

---

### 4.5 Student Committee (`/team`, `/team/[id]`, `/team/individual/[id]`)
- **Listing (`/team`):**
  - Ordered ascending by `created_at` (controlled by Admin drag-reorder / arrows).
  - Header: badge `Student Leadership`, title `Meet the minds behind SHAIDS`, subtitle *"Working together to build a thriving ecosystem for the next generation of AI & Data Science innovators."*
  - Empty fallback: `"Student Committee Updating"`.
  - `TeamCard` (links photo, name, and `"View Profile"` button to `/team/${id}`): shows circular avatar (or 👤 fallback), `name`, `role`, and sanitized social buttons (GitHub, LinkedIn, Instagram, `mailto:`).
- **Detail Routes:**
  - **`/team/[id]` (`TeamDetailClient`):** Profile card + sanitized social links; right column displays `Overview` (`bio || "Core student council member at SHAIDS."`), conditional `Skills & Technical Focus` badges, and conditional `Interests & Achievements` list. Back link → `/team`.
  - **`/team/individual/[id]` (`TeamIndividualClient`):** Duplicate profile view that **additionally renders** a `Batch & Graduation` card (`Bachelor of Engineering (AI & DS)`, `Graduation Year: member.graduation_year || '2026'`). Currently not linked by `TeamCard`.

---

### 4.6 Faculty & Staff Directory (`/staff`, `/staff/[id]`)
- **Listing (`/staff`):**
  - Ordered ascending by `created_at` (controlled by Admin drag-reorder / arrows).
  - Header: badge `Academic Mentorship`, title `Meet our Faculty & Staff`, subtitle *"The guiding forces and mentors who empower our students to innovate and excel in AI & Data Science."*
  - Empty fallback: `"Faculty Roster Updating"`.
  - `StaffCard` (links photo, name, and `"View Profile"` button to `/staff/${id}`): avatar (or 🎓 fallback), `name`, `designation`, `department || 'Artificial Intelligence & Data Science'`, optional `mailto:email`.
- **Detail Route (`/staff/[id]`):**
  - Cold-load guard + Not Found → `/staff`.
  - Profile card (`image_url`, `name`, `designation`, `mailto:email`) + right column:
    - `Overview`: `bio || "Faculty member at ACPCE Artificial Intelligence & Data Science department."`
    - Conditional `Qualifications & Background`: `qualification` pill + `Key Expertise & Topics` chips (`expertise` array).

---

### 4.7 Legal Pages (`/privacy`, `/terms`)
Static informational pages using dynamic `new Date().getFullYear()` in the date/copyright footer:
- **`/privacy` (`Privacy Policy`, Last updated: `October <year>`):** Covers 8 numbered sections (`1. Who We Are`, `2. Information We Display`, `3. Information We Collect` — explicitly states no tracking/analytics/ad cookies are used and links Supabase's privacy policy, `4. Admin Panel` — mentions Supabase Auth + `sessionStorage` + 3-minute inactivity logout, `5. Third-Party Services` — Supabase, Unsplash, Vercel, `6. Data Removal Requests` — 15 working days SLA via department admin, `7. Changes to This Policy`, `8. Contact` — Instagram `@shaids_acpce/`).
- **`/terms` (`Terms of Use`, Last updated: `October <year>`):** Covers 11 numbered sections (`1. Acceptance`, `2. About This Website`, `3. Intellectual Property` — Vedant Mahamunkar & Dept. of AI & DS, ACPCE, `4. Permitted Use` — allowed vs prohibited automated scraping/admin intrusion, `5. Admin Panel Access` — references India IT Act, 2000, `6. Accuracy of Information`, `7. External Links`, `8. Disclaimer of Liability`, `9. Governing Law` — India IT Act 2000, Navi Mumbai jurisdiction, `10. Changes to Terms`, `11. Contact`).

---

## 5. Admin Authentication & CMS Dashboard (`/admin/login`, `/admin`)

### 5.1 Authentication & Session Security (`AdminLoginPage` & `AdminShell`)
1. **Login (`/admin/login`):**
   - Form fields: `Admin Email` (`email` input, validated by `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`) + `Password` (`password` input).
   - If `isSupabaseConfigured && supabase`: calls `supabase.auth.signInWithPassword({ email, password })`. On success, sets `sessionStorage.setItem('shaids_admin_session', JSON.stringify({ email, authenticated: true, role: 'admin' }))` and navigates to `/admin`.
   - On network/fetch error when Supabase IS configured: does **NOT** grant demo access (shows error toast `"Authentication service is temporarily unavailable..."`).
   - Only when Supabase is **NOT** configured: allows local demo sign-in with any valid email + password ≥ 4 chars (displays warning banner `"Local Demo Mode Active"`).
2. **Route Protection (`AdminShell` wrapping `/admin`):**
   - Starts with `authenticated = null` (renders `"Checking Admin Session..."` spinner — **prevents dashboard flash** before verification!).
   - When `isSupabaseConfigured && supabase`: ignores `sessionStorage` alone; races `supabase.auth.getSession()` against a `3000ms` timeout, clears `shaids_admin_session` if no active session, subscribes to `supabase.auth.onAuthStateChange`, and calls `router.replace('/admin/login')` when unauthenticated.
   - **Auto-Logout Timer:** Inactivity timeout of `3 * 60 * 1000` (3 minutes) listening to `mousemove`, `keydown`, `mousedown`, `touchstart`, `scroll`. Signs out of Supabase, clears `sessionStorage`, toasts warning, and redirects to `/admin/login`.
   - **Top Bar Controls:** Displays DB badge (`Connected to Supabase DB` vs `Local Storage Mode`), `Auto logout: 3m inactivity` badge, `"View Live Site"` (`/` new tab), and `"Sign Out"`.

### 5.2 Shared Admin Image Cropper & Uploader Behavior
- **URL Validation (`validateOptionalUrl`):** Rejects anything not starting with `https://`, `http://`, or `/` (excluding `//`).
- **Single Image Cropping (`ImageCropperModal`):**
  - Triggered by single-image uploaders (`Home Config` 4 banners, `Event` banner, `Fest Sub-Event` banner, `Project` banner, `Highlight` banner, `Team` photo, `Staff` photo).
  - Supports zoom slider (`0.5` to `3`, step `0.05`), mouse drag panning, and `90°` step rotation.
  - Renders to an offscreen `<canvas>` of `800 x Math.round(800 / aspectRatio)` pixels, fills background black, exports JPEG at `0.92` quality (`<name>_cropped.jpg`), and passes file to `uploadMediaFile()`.
  - **Aspect Ratios Used:** `16 / 9` for Home showcase banners, Events, Fest Sub-Events, Projects, Highlights; `1` (square `800x800`) for Team and Staff profile portraits.
- **Batch Multi-Image Uploader (`handleBatchFileUpload`):** Bypasses cropper, loops sequentially through selected `files`, uploads via `uploadMediaFile`, and appends resulting URLs to gallery arrays (`events.gallery_images`, `fest_sub_events.event_gallery`, `projects.gallery`, `highlights.gallery`, and `fest_galleries[festId]`).

### 5.3 CMS Tabs, Fields, Defaults & Validations (`/admin`)

The dashboard has 7 tabs (`activeTab`):

#### Tab 1: `Overview & Home Gallery` (`overview`)
- **4 Live Counters:**
  - `Total Events`: count of `events` excluding items where `category === 'Flagship Fest' || category === 'Fest' || type === 'Fest' || type === 'Flagship'`
  - `Student Committee`: `team.length`
  - `Faculty & Staff`: `staff.length`
  - `Learning Resources`: `resources.length`
- **Home Page Photo Changing Manager (`home_config`):**
  - 4 URL + `16/9` Crop & Upload fields: `image_events`, `image_team`, `image_resources`, `image_staff`. *(Note: text/stat fields in `home_config` table have no inputs on this form in v1.0.)*

#### Tab 2: `Events` (`events`)
- Lists all `events` showing `isEventCompleted(evt)` status (`Completed` vs `Upcoming`), category/type badge, poster preview, Edit, Delete (`deleteEvent`).
- **Add/Edit Event Modal (Default on Add:** `category: 'Technical Event'`, `type: 'Workshop'`, `has_registration: true`, `gallery_images: []`**):**
  - `title` (text, required)
  - `category` (select: `Technical Event`, `Non-Technical Event`, `Industrial Visit`)
  - `type` (select: `Workshop`, `Seminar`, `Bootcamp`, `Hackathon`, `Cultural`, `Guest Lecture`)
  - `date` (date, required) & `end_date` (date, optional) & `time` (text, optional)
  - `location` (text, required) & `organizer` (text, fallback `'SHAIDS Team'`)
  - `image_url` (text URL + `16/9` Crop & Upload)
  - `description` (textarea) & `long_description` (textarea)
  - `brochure_url` (url, validated optional) & `registration_url` (url, validated optional)
  - Checkboxes: `Open Registration` (`has_registration`), `Mark as Past Event` (`is_past`)
  - `gallery_images`: Batch multi-photo uploader + per-photo remove button
  - Submit validation: requires non-empty `title`, `date`, `location` + safe URLs.

#### Tab 3: `College Fests & Sub-Events` (`fests`)
- **Section A — Fest Sub-Events:** List of `festSubEvents` with fest badge, Edit, Delete.
  - **Fest Sub-Event Modal (Default on Add:** `festId: 'vectors'`, `eventGallery: []`**):**
    - `festId` (select: `vectors` | `kurukshetra` | `rhythms`, required)
    - `image` (text URL + `16/9` Crop & Upload; save fallback: Unsplash image)
    - `title` (text, required)
    - `winner` (text, fallback `'TBD'`), `runnerUp` (text, fallback `'TBD'`), `organizer` (text, fallback `'SHAIDS Committee'`)
    - `desc` (textarea) *(Note: `detailedInfo` is supported in schema/model/display, but v1.0 modal omits an input field for it)*
    - `eventGallery`: Batch multi-photo uploader + remove button
- **Section B — Fest Gallery Carousel Manager:**
  - Selector tabs: `VECTORS`, `KURUKSHETRA`, `RHYTHMS`.
  - Controls to paste & validate single photo URL (`+ Add to Carousel`) OR batch upload multiple photos (`Batch Upload Photos`) immediately saved to `fest_galleries[selectedFest]`, plus per-photo delete button.

#### Tab 4: `Achievements & Projects` (`achievements`)
Contains 5 sub-managers stacked vertically:
1. **Best Capstone Projects (`projects`):**
   - Modal defaults: `{ gallery: [] }`. Required: `title`, `abstract`.
   - Fields: `image` (URL + `16/9` crop; fallback Unsplash), `title`*, `category` (fallback `'Healthcare & Deep Learning'`), `advisor` (fallback `'Prof. Suriya Kala A. V.'`), `rawTeam` (comma-separated → `string[]`), `rawTechStack` (comma-separated → `string[]`), `github` (validated url), `demo` (validated url), `abstract`*, `gallery` (batch screenshots + remove).
2. **NPTEL Achievers & Faculty (`nptel`):**
   - Required: `name`, `course`.
   - Fields: `name`*, `course`*, `cert` (fallback `'NPTEL Elite'`), `score` (fallback `'85%'`), checkbox `Faculty NPTEL Achiever` (`isFaculty`). *(Note: `year` defaults to `'TE AI & DS'` on save; v1.0 modal lacks an input for `year`.)*
3. **National & Intercollegiate Highlights (`highlights`):**
   - Modal defaults: `{ gallery: [] }`. Required: `title`, `description`.
   - Fields: `title`*, `category` (fallback `'National Level Hackathon'`), `achievement` (`Position / Outcome`), `team` (fallback `'Department Team'`), `location` (labeled `'Location & Date'`, fallback `'National Center'`), `description`*, `image` (URL + `16/9` crop; fallback Unsplash), `gallery` (batch uploader + remove). *(Note: `date` defaults to `'2026'` on save; v1.0 modal has no separate `date` input.)*
4. **Academic Toppers (`toppers`):**
   - Modal defaults: `{ semType: 'Even', yearBatch: 'SE', rank: 'Rank 1' }`. Required: `name`, `sgpa`.
   - Fields: `name`*, `semType` (`Even` | `Odd`)*, `yearBatch` (`SE` | `TE` | `BE`)*, `rank` (fallback `'Rank 1'`), `sgpa`*.
5. **Student Domain Excellence Awards (`domainAwards`):**
   - Required: `title`, `recipient`.
   - Fields: `title`*, `recipient`*, `domain` (fallback `'AI & Data Innovation'`).

#### Tab 5: `Student Committee` (`team`)
- Supports **HTML5 Drag-and-Drop reordering** (`draggable` cards) AND **Move Up / Move Down chevron buttons** → calls `reorderTeamMembers()`.
- **Team Member Modal (Default on Add:** `{ graduation_year: '2026' }`**):** Required: `name`, `role`.
  - Fields: `name`*, `role`*, `image_url` (URL + `1/1` square Crop & Upload), `graduation_year`, `email`, `github` (validated URL), `linkedin` (validated URL), `instagram` (validated URL), `bio` (textarea), `rawSkills` (comma-separated → `skills`), `rawAchievements` (comma-separated → `achievements`). *(Fallback `category: 'Core Team'` in Admin vs `'Core Office Bearers'` in SQL.)*

#### Tab 6: `Faculty` (`staff`)
- Supports **HTML5 Drag-and-Drop reordering** AND **Move Up / Move Down chevron buttons** → calls `reorderStaffMembers()`.
- **Faculty Modal (Default on Add:** `{ designation: 'Assistant Professor', department: 'Artificial Intelligence & Data Science' }`**):** Required: `name`, `designation`.
  - Fields: `name`*, `designation`*, `qualification`, `department` (default `'Artificial Intelligence & Data Science'`), `image_url` (URL + `1/1` square Crop & Upload), `email`, `bio` (textarea), `rawExpertise` (comma-separated → `expertise`).

#### Tab 7: `Resources` (`resources`)
- **Resource Modal (Default on Add:** `{ category: 'Notes' }`**):** Required: `title`, valid `link`.
  - Fields: `title`*, `category` (select: `Notes` | `Syllabus` | `Question Papers` | `Lab Manuals` | `Tutorial Video`), `author` (fallback `'SHAIDS Team'`), `link`* (validated URL), `rawTags` (comma-separated → `tags`), `description` (textarea).

---

## 6. Lightbox (`ImageLightbox`) Functional Spec
Shared full-screen modal used on `/events/fests/*`, `/about/achievements/highlights`, and `/about/achievements/projects`:
- Managed via `useDialogBehavior` (`Escape` close, scroll lock, Tab focus trap).
- Keyboard shortcuts: `ArrowLeft` / `ArrowRight` navigate (wrapping modulo array length, resetting zoom to `1`), `+`/`=` zoom in (`+0.3` up to `3.0`), `-` zoom out (`-0.3` down to `0.6`).
- UI controls: `{index + 1} / {images.length}` counter, Zoom Out / Reset (`Math.round(zoom * 100)%`) / Zoom In, Close button, Left/Right navigation arrows when `images.length > 1`, and clickable bottom thumbnail strip.

---

## 7. v1.0 Technical Debt & Recommended Upgrades for v2.0

When implementing v2.0 from scratch using this spec, fix these structural gaps observed in v1.0:

1. **Replace `created_at` Overwrite Ordering with `display_order`:** v1.0's `reorderTeamMembers` / `reorderStaffMembers` mutate Postgres `created_at` timestamps sequentially because `team` and `staff` SQL tables lack a `display_order` column. Add `display_order INTEGER DEFAULT 0` to `team`, `staff`, `toppers`, and `domain_awards` in v2.0.
2. **Harden Supabase RLS & Storage Policies:** `supabase-schema.sql` currently seeds `FOR ALL USING (true)` policies (allowing unauthenticated writes if applied verbatim). In v2.0, restrict public `SELECT` (`USING (true)`) and require `auth.role() = 'authenticated'` for `INSERT`/`UPDATE`/`DELETE` on all tables and `storage.objects` in `shaids-assets`. Also verify `ALTER PUBLICATION supabase_realtime ADD TABLE ...` is included for all live-synced tables.
3. **Wire or Remove Unused `home_config` Columns:** `hero_headline`, `hero_subtitle`, `announcement_text`, `about_text`, `stat_members`, `stat_events`, and `stat_workshops` exist in DB/schema but are neither editable in `/admin` nor rendered by `Hero` / `About` (only the 4 showcase images are active). Decide cleanly whether v2.0 should make Hero/About/Announcements CMS-editable or trim unused columns.
4. **Unify `/team/[id]` & `/team/individual/[id]`:** Both detail pages duplicate team profile rendering, while only `/team/individual/[id]` renders `graduation_year` and `TeamCard` never links to it. Consolidate into `/team/[id]` in v2.0 (including `graduation_year`).
5. **Expose Missing Admin Modal Inputs:**
   - **Highlights Modal:** Separate `location` and `date` inputs (`date` is currently hardcoded/defaulted to `'2026'` because the UI combined the label into `"Location & Date"` on `location`).
   - **NPTEL Modal:** Add an explicit `year` / Class Batch input (currently defaults to `'TE AI & DS'` on save).
   - **Fest Sub-Event Modal:** Add `detailedInfo` textarea (currently `FestDetailTemplate` reads `detailedInfo || desc`, with no admin input to set `detailedInfo`).
6. **Consistent Past-Event Check & Resource Link Flows:**
   - Use `isEventCompleted(event)` in `/events/[id]` sidebar (v1.0 only checks `event.is_past`, whereas `/events` listing checks `isEventCompleted(event)` — mismatch if an event's date passes without manually checking `"Mark as Past Event"`).
   - Decide whether `/resources` cards should open external links directly (`ResourceCard` v1.0 behavior) or navigate to `/resources/[id]` (which exists in v1.0 but isn't linked from `ResourceCard`).
   - Consider rendering `cert` badge and `score` fields on `/about/achievements/nptel` public cards since Admins already enter them.
7. **Wire or Prune `academic_year` Filtering:** 6 tables (`events`, `team`, `projects`, `nptel`, `highlights`, `fest_sub_events`) already store `academic_year` (`'2026-27' | '2025-26'`), ready for an Academic Year archive filter on public pages and `/admin`.
8. **Dynamic SSR Metadata & Delete Confirmations:** Add delete confirmation dialogs in `/admin` before calling `delete*()`, and consider dynamic `generateMetadata` fetches on `[id]` detail pages + `sitemap.ts` in v2.0 so shared links display the actual event/member/resource title.
