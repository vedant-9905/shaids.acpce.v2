-- ============================================================================
-- SHAIDS Portal v2.0 — Complete Supabase PostgreSQL, Storage & Realtime Schema
-- Run this script once in the SQL Editor of your new Supabase project.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Events
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  long_description TEXT,
  date TEXT NOT NULL,
  end_date TEXT,
  time TEXT,
  location TEXT NOT NULL,
  image_url TEXT,
  type TEXT DEFAULT 'Workshop',
  category TEXT DEFAULT 'Technical Event',
  organizer TEXT DEFAULT 'SHAIDS Core Team',
  brochure_url TEXT,
  registration_url TEXT,
  has_registration BOOLEAN DEFAULT true,
  is_past BOOLEAN DEFAULT false,
  academic_year TEXT DEFAULT '2026-27',
  gallery_images TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Student Committee (Team)
CREATE TABLE IF NOT EXISTS public.team (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  category TEXT DEFAULT 'Core Office Bearers',
  image_url TEXT,
  github TEXT,
  linkedin TEXT,
  instagram TEXT,
  email TEXT,
  bio TEXT,
  graduation_year TEXT,
  academic_year TEXT DEFAULT '2026-27',
  skills TEXT[] DEFAULT '{}',
  achievements TEXT[] DEFAULT '{}',
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Faculty & Staff
CREATE TABLE IF NOT EXISTS public.staff (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  designation TEXT NOT NULL,
  department TEXT DEFAULT 'Artificial Intelligence & Data Science',
  qualification TEXT,
  expertise TEXT[] DEFAULT '{}',
  email TEXT,
  image_url TEXT,
  bio TEXT,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Student Resources
CREATE TABLE IF NOT EXISTS public.resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  link TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  author TEXT DEFAULT 'SHAIDS Technical Team',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Best Capstone Projects
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  abstract TEXT NOT NULL,
  team TEXT[] DEFAULT '{}',
  advisor TEXT NOT NULL,
  tech_stack TEXT[] DEFAULT '{}',
  image TEXT,
  gallery TEXT[] DEFAULT '{}',
  academic_year TEXT DEFAULT '2026-27',
  github TEXT,
  demo TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. NPTEL Certifications
CREATE TABLE IF NOT EXISTS public.nptel (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  course TEXT NOT NULL,
  cert TEXT NOT NULL,
  score TEXT NOT NULL,
  year TEXT NOT NULL,
  academic_year TEXT DEFAULT '2026-27',
  is_faculty BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Department Highlights & Accolades
CREATE TABLE IF NOT EXISTS public.highlights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  team TEXT NOT NULL,
  location TEXT NOT NULL,
  date TEXT NOT NULL,
  description TEXT NOT NULL,
  achievement TEXT,
  image TEXT,
  gallery TEXT[] DEFAULT '{}',
  academic_year TEXT DEFAULT '2026-27',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Flagship Fest Sub-Events
CREATE TABLE IF NOT EXISTS public.fest_sub_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fest_id TEXT NOT NULL,
  title TEXT NOT NULL,
  organizer TEXT NOT NULL,
  winner TEXT NOT NULL,
  runner_up TEXT NOT NULL,
  desc_text TEXT NOT NULL,
  detailed_info TEXT,
  image TEXT,
  academic_year TEXT DEFAULT '2026-27',
  event_gallery TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Flagship Fest Photo Galleries
CREATE TABLE IF NOT EXISTS public.fest_galleries (
  id TEXT PRIMARY KEY,
  gallery TEXT[] DEFAULT '{}',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.fest_galleries (id, gallery)
VALUES
  ('vectors', '{}'),
  ('kurukshetra', '{}'),
  ('rhythms', '{}')
ON CONFLICT (id) DO NOTHING;

-- 10. Academic Toppers
CREATE TABLE IF NOT EXISTS public.toppers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sem_type TEXT NOT NULL,
  year_batch TEXT NOT NULL,
  rank TEXT NOT NULL,
  name TEXT NOT NULL,
  sgpa TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. Domain Excellence Awards
CREATE TABLE IF NOT EXISTS public.domain_awards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  recipient TEXT NOT NULL,
  domain TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. Home Configuration
CREATE TABLE IF NOT EXISTS public.home_config (
  id TEXT PRIMARY KEY DEFAULT 'default',
  hero_headline TEXT,
  hero_subtitle TEXT,
  announcement_text TEXT,
  about_text TEXT,
  stat_members TEXT,
  stat_events TEXT,
  stat_workshops TEXT,
  image_events TEXT,
  image_team TEXT,
  image_resources TEXT,
  image_staff TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.home_config (
  id,
  hero_headline,
  hero_subtitle,
  announcement_text,
  about_text,
  stat_members,
  stat_events,
  stat_workshops,
  image_events,
  image_team,
  image_resources,
  image_staff
)
VALUES (
  'default',
  'Innovating Intelligence',
  'The official student community of Department of Artificial Intelligence & Data Science at ACPCE. We are the bridge between academic theory and the cutting-edge reality of AI & Data Science.',
  'VECTORS 2026 National AI Hackathon Announced!',
  'SHAIDS (Student Hub for Artificial Intelligence & Data Science) is dedicated to fostering innovation, technical growth, and collaborative learning across all batches.',
  '480+',
  '24+',
  '16+',
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80',
  'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&q=80',
  'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=1200&q=80',
  'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1200&q=80'
)
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- v2.0 Attribution Columns (Safe for both fresh installs & v1.8 upgrades)
-- ============================================================================
DO $$
DECLARE
  tbl TEXT;
  tables TEXT[] := ARRAY[
    'events',
    'team',
    'staff',
    'resources',
    'projects',
    'nptel',
    'highlights',
    'fest_sub_events',
    'fest_galleries',
    'toppers',
    'domain_awards',
    'home_config'
  ];
BEGIN
  FOREACH tbl IN ARRAY tables LOOP
    EXECUTE format(
      'ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL',
      tbl
    );
    EXECUTE format(
      'ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL',
      tbl
    );
    EXECUTE format(
      'ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS updated_by_name TEXT',
      tbl
    );
  END LOOP;
END $$;

-- ============================================================================
-- v2.0 RBAC (public.admin_roles), Audit Logs & Security-Definer Helpers
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.admin_roles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  display_name TEXT,
  role TEXT NOT NULL CHECK (role IN ('superadmin', 'admin')),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.admin_roles ENABLE ROW LEVEL SECURITY;

-- Security-definer helpers prevent recursive RLS lookup cycles
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_roles
    WHERE user_id = auth.uid()
      AND role IN ('superadmin', 'admin')
  );
$$;

CREATE OR REPLACE FUNCTION public.is_superadmin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_roles
    WHERE user_id = auth.uid()
      AND role = 'superadmin'
  );
$$;

DROP POLICY IF EXISTS "Read Own Or Superadmin Roles" ON public.admin_roles;
CREATE POLICY "Read Own Or Superadmin Roles"
  ON public.admin_roles FOR SELECT
  USING (user_id = auth.uid() OR public.is_superadmin());

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_email TEXT NOT NULL,
  actor_name TEXT,
  action TEXT NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE', 'REORDER', 'USER_ADMIN')),
  table_name TEXT NOT NULL,
  record_id TEXT,
  summary TEXT NOT NULL,
  diff JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins Read Audit Logs" ON public.audit_logs;
CREATE POLICY "Admins Read Audit Logs"
  ON public.audit_logs FOR SELECT
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins Append Own Audit Logs" ON public.audit_logs;
CREATE POLICY "Admins Append Own Audit Logs"
  ON public.audit_logs FOR INSERT
  WITH CHECK (public.is_admin() AND actor_id = auth.uid());

-- ============================================================================
-- Row Level Security: Public READ, Role-Verified Admin WRITE (public.is_admin())
-- NOTE: Bootstrap at least one superadmin in public.admin_roles right after running:
--   INSERT INTO public.admin_roles (user_id, email, display_name, role)
--   SELECT id, email, COALESCE(raw_user_meta_data->>'full_name', email), 'superadmin'
--   FROM auth.users WHERE email = 'your-superadmin@example.com'
--   ON CONFLICT (user_id) DO UPDATE SET role = 'superadmin';
-- ============================================================================
DO $$
DECLARE
  tbl TEXT;
  tables TEXT[] := ARRAY[
    'events',
    'team',
    'staff',
    'resources',
    'projects',
    'nptel',
    'highlights',
    'fest_sub_events',
    'fest_galleries',
    'toppers',
    'domain_awards',
    'home_config'
  ];
BEGIN
  FOREACH tbl IN ARRAY tables LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tbl);

    EXECUTE format('DROP POLICY IF EXISTS "Public read %1$s" ON public.%1$I', tbl);
    EXECUTE format('CREATE POLICY "Public read %1$s" ON public.%1$I FOR SELECT USING (true)', tbl);

    -- Drop legacy v1.8 permissive policies explicitly to avoid OR-combined bypasses
    EXECUTE format('DROP POLICY IF EXISTS "Authenticated insert %1$s" ON public.%1$I', tbl);
    EXECUTE format('DROP POLICY IF EXISTS "Admin insert %1$s" ON public.%1$I', tbl);
    EXECUTE format('CREATE POLICY "Admin insert %1$s" ON public.%1$I FOR INSERT WITH CHECK (public.is_admin())', tbl);

    EXECUTE format('DROP POLICY IF EXISTS "Authenticated update %1$s" ON public.%1$I', tbl);
    EXECUTE format('DROP POLICY IF EXISTS "Admin update %1$s" ON public.%1$I', tbl);
    EXECUTE format('CREATE POLICY "Admin update %1$s" ON public.%1$I FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin())', tbl);

    EXECUTE format('DROP POLICY IF EXISTS "Authenticated delete %1$s" ON public.%1$I', tbl);
    EXECUTE format('DROP POLICY IF EXISTS "Admin delete %1$s" ON public.%1$I', tbl);
    EXECUTE format('CREATE POLICY "Admin delete %1$s" ON public.%1$I FOR DELETE USING (public.is_admin())', tbl);
  END LOOP;
END $$;

-- ============================================================================
-- Storage Bucket: shaids-assets (Public read, Admin role write/delete)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('shaids-assets', 'shaids-assets', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Public buckets serve /storage/v1/object/public/* directly without needing an anon SELECT policy.
-- Restricting SELECT to public.is_admin() blocks public file enumeration while keeping admin remove() working.
DROP POLICY IF EXISTS "Public read shaids-assets" ON storage.objects;
DROP POLICY IF EXISTS "Admin read shaids-assets" ON storage.objects;
CREATE POLICY "Admin read shaids-assets"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'shaids-assets' AND public.is_admin());

DROP POLICY IF EXISTS "Authenticated upload shaids-assets" ON storage.objects;
DROP POLICY IF EXISTS "Admin upload shaids-assets" ON storage.objects;
CREATE POLICY "Admin upload shaids-assets"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'shaids-assets' AND public.is_admin());

DROP POLICY IF EXISTS "Authenticated update shaids-assets" ON storage.objects;
DROP POLICY IF EXISTS "Admin update shaids-assets" ON storage.objects;
CREATE POLICY "Admin update shaids-assets"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'shaids-assets' AND public.is_admin())
  WITH CHECK (bucket_id = 'shaids-assets' AND public.is_admin());

DROP POLICY IF EXISTS "Authenticated delete shaids-assets" ON storage.objects;
DROP POLICY IF EXISTS "Admin delete shaids-assets" ON storage.objects;
CREATE POLICY "Admin delete shaids-assets"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'shaids-assets' AND public.is_admin());

-- ============================================================================
-- Supabase Realtime Publication
-- ============================================================================
DO $$
DECLARE
  tbl TEXT;
  tables TEXT[] := ARRAY[
    'events',
    'team',
    'staff',
    'resources',
    'projects',
    'nptel',
    'highlights',
    'fest_sub_events',
    'fest_galleries',
    'toppers',
    'domain_awards',
    'home_config'
  ];
BEGIN
  FOREACH tbl IN ARRAY tables LOOP
    IF NOT EXISTS (
      SELECT 1
      FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = tbl
    ) THEN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', tbl);
    END IF;
  END LOOP;
END $$;

-- ============================================================================
-- One-Time Admin Invites (Server Service-Role Only)
-- RLS enabled with zero public policies so client keys cannot list tokens.
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.admin_invites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token_hash TEXT UNIQUE NOT NULL,
  invited_email TEXT NOT NULL,
  invited_name TEXT,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('superadmin', 'admin')),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_by_email TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  consumed_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.admin_invites ENABLE ROW LEVEL SECURITY;
