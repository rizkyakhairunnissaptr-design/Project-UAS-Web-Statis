-- =============================================================================
-- CLOUDX 2026 — Supabase PostgreSQL Schema (MongoDB -> Supabase Migration Ready)
-- Safe to run multiple times (idempotent) in Supabase SQL Editor.
-- Covers all 7 collections:
--   1. event_settings
--   2. speakers
--   3. agendas (including dynamic location_room, session_detail_*, performers JSONB)
--   4. sponsors
--   5. exhibitors
--   6. registrations
--   7. admin_users
-- Plus indexes, updated_at triggers, Row Level Security (RLS), & Storage Bucket.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Helper trigger function to automatically maintain updated_at timestamps
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- =============================================================================
-- 1. event_settings
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.event_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  event_name TEXT NOT NULL DEFAULT 'CLOUDX 2026',
  tagline TEXT NOT NULL DEFAULT 'Powering Indonesia''s Digital Future',
  subtitle TEXT NOT NULL DEFAULT 'National Conference & Industry Exhibition',
  theme TEXT NOT NULL DEFAULT 'Accelerating Digital Infrastructure, Cloud Innovation, and Sustainable Data Center Development in Indonesia',
  event_date TEXT NOT NULL DEFAULT '2026-12-19',
  event_date_display_id TEXT NOT NULL DEFAULT '19 Desember 2026',
  event_date_display_en TEXT NOT NULL DEFAULT 'December 19, 2026',
  event_time TEXT NOT NULL DEFAULT '08.00–17.00 WIB',
  venue_name TEXT NOT NULL DEFAULT 'Jakarta International Convention Center (JICC)',
  venue_address TEXT NOT NULL DEFAULT 'Jl. Gatot Subroto, Gelora, Tanah Abang, Jakarta Pusat 10270, Indonesia',
  event_format TEXT NOT NULL DEFAULT 'Offline',
  max_capacity INTEGER NOT NULL DEFAULT 500 CHECK (max_capacity > 0),
  target_exhibitors INTEGER NOT NULL DEFAULT 20,
  organizer TEXT NOT NULL DEFAULT 'CLOUDX Event Committee',
  category TEXT NOT NULL DEFAULT 'National Conference & Industry Exhibition',
  description_id TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  contact_email TEXT NOT NULL DEFAULT 'secretariat@cloudx2026.id',
  contact_phone TEXT NOT NULL DEFAULT '+62 21 5088 2026',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_event_settings_updated_at ON public.event_settings;
CREATE TRIGGER trg_event_settings_updated_at
  BEFORE UPDATE ON public.event_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =============================================================================
-- 2. speakers
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.speakers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  title TEXT NOT NULL,
  organization TEXT NOT NULL,
  category TEXT NOT NULL,
  topic TEXT NOT NULL,
  bio_id TEXT NOT NULL DEFAULT '',
  bio_en TEXT NOT NULL DEFAULT '',
  photo_url TEXT NOT NULL DEFAULT '',
  is_keynote BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_speakers_sort_order ON public.speakers (sort_order ASC, created_at ASC);

DROP TRIGGER IF EXISTS trg_speakers_updated_at ON public.speakers;
CREATE TRIGGER trg_speakers_updated_at
  BEFORE UPDATE ON public.speakers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =============================================================================
-- 3. agendas (Dynamic Session Details & Multi-Performer Array)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.agendas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  time_slot TEXT NOT NULL,
  title TEXT NOT NULL,
  description_id TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  session_detail_id TEXT NOT NULL DEFAULT '',
  session_detail_en TEXT NOT NULL DEFAULT '',
  location_room TEXT NOT NULL DEFAULT 'Plenary Hall · JICC',
  speaker_id UUID REFERENCES public.speakers(id) ON DELETE SET NULL,
  speaker_name TEXT NOT NULL DEFAULT '',
  performers JSONB NOT NULL DEFAULT '[]'::jsonb,
  category TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Safe additive columns if upgrading an older Supabase agendas table
ALTER TABLE public.agendas ADD COLUMN IF NOT EXISTS session_detail_id TEXT NOT NULL DEFAULT '';
ALTER TABLE public.agendas ADD COLUMN IF NOT EXISTS session_detail_en TEXT NOT NULL DEFAULT '';
ALTER TABLE public.agendas ADD COLUMN IF NOT EXISTS location_room TEXT NOT NULL DEFAULT 'Plenary Hall · JICC';
ALTER TABLE public.agendas ADD COLUMN IF NOT EXISTS performers JSONB NOT NULL DEFAULT '[]'::jsonb;

CREATE INDEX IF NOT EXISTS idx_agendas_sort_order ON public.agendas (sort_order ASC, time_slot ASC);
CREATE INDEX IF NOT EXISTS idx_agendas_performers_gin ON public.agendas USING GIN (performers);

DROP TRIGGER IF EXISTS trg_agendas_updated_at ON public.agendas;
CREATE TRIGGER trg_agendas_updated_at
  BEFORE UPDATE ON public.agendas
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =============================================================================
-- 4. sponsors
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.sponsors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  tier TEXT NOT NULL CHECK (tier IN ('Main Sponsor', 'Supporting Sponsor', 'Media Partner')),
  description TEXT NOT NULL DEFAULT '',
  logo_url TEXT NOT NULL DEFAULT '',
  website_url TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sponsors_sort_order ON public.sponsors (sort_order ASC, created_at ASC);

-- =============================================================================
-- 5. exhibitors
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.exhibitors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name TEXT NOT NULL,
  category TEXT NOT NULL,
  booth_number TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  logo_url TEXT NOT NULL DEFAULT '',
  website_url TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_exhibitors_booth ON public.exhibitors (booth_number ASC, sort_order ASC);

-- =============================================================================
-- 6. registrations
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_code TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  whatsapp TEXT NOT NULL,
  institution TEXT NOT NULL,
  job_position TEXT NOT NULL,
  participant_category TEXT NOT NULL CHECK (
    participant_category IN (
      'Student',
      'Academic',
      'Professional',
      'Business Owner',
      'Government Representative',
      'General Public'
    )
  ),
  country TEXT NOT NULL,
  registration_type TEXT NOT NULL CHECK (
    registration_type IN ('Conference Only', 'Conference + Exhibition')
  ),
  status TEXT NOT NULL DEFAULT 'Confirmed',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_registrations_email_lower ON public.registrations (LOWER(email));
CREATE INDEX IF NOT EXISTS idx_registrations_category ON public.registrations (participant_category);
CREATE INDEX IF NOT EXISTS idx_registrations_created_at ON public.registrations (created_at DESC);

-- =============================================================================
-- 7. admin_users
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_admin_users_email_lower ON public.admin_users (LOWER(email));

-- =============================================================================
-- ROW LEVEL SECURITY (RLS)
-- Backend API uses SUPABASE_SERVICE_ROLE_KEY strictly on the server (bypasses RLS).
-- Public anon key can only read public showcase tables, never PII or admin_users.
-- =============================================================================
ALTER TABLE public.event_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.speakers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agendas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sponsors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exhibitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read event_settings" ON public.event_settings;
CREATE POLICY "Public read event_settings" ON public.event_settings FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read speakers" ON public.speakers;
CREATE POLICY "Public read speakers" ON public.speakers FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read agendas" ON public.agendas;
CREATE POLICY "Public read agendas" ON public.agendas FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read sponsors" ON public.sponsors;
CREATE POLICY "Public read sponsors" ON public.sponsors FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read exhibitors" ON public.exhibitors;
CREATE POLICY "Public read exhibitors" ON public.exhibitors FOR SELECT USING (true);

DROP POLICY IF EXISTS "No direct anon access to registrations" ON public.registrations;
CREATE POLICY "No direct anon access to registrations" ON public.registrations FOR ALL USING (false);

DROP POLICY IF EXISTS "No direct anon access to admin_users" ON public.admin_users;
CREATE POLICY "No direct anon access to admin_users" ON public.admin_users FOR ALL USING (false);

-- =============================================================================
-- STORAGE BUCKET (Speaker photos, Performer avatars & Sponsor logos)
-- =============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('cloudx-media', 'cloudx-media', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read cloudx-media" ON storage.objects;
CREATE POLICY "Public read cloudx-media"
ON storage.objects FOR SELECT
USING (bucket_id = 'cloudx-media');
