-- ============================================================================
-- Global Health Intelligence — PostgreSQL / Supabase Migration (001)
-- Normalized relational schema with referential integrity, indexes, and RLS.
-- Run against PostgreSQL 15+ or Supabase SQL Editor for hosted Postgres.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Regions
CREATE TABLE IF NOT EXISTS regions (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Countries
CREATE TABLE IF NOT EXISTS countries (
  code CHAR(3) PRIMARY KEY,
  iso2 CHAR(2) UNIQUE NOT NULL,
  numeric_code CHAR(3) UNIQUE NOT NULL,
  name TEXT NOT NULL,
  region_code TEXT NOT NULL REFERENCES regions(code) ON UPDATE CASCADE,
  income_group TEXT NOT NULL,
  population BIGINT,
  population_year INTEGER,
  population_source TEXT,
  capital TEXT,
  health_system_summary TEXT NOT NULL,
  key_challenges JSONB NOT NULL DEFAULT '[]'::jsonb,
  ministry_url TEXT,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft','pending_review','approved','published','archived')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_countries_region ON countries(region_code);
CREATE INDEX IF NOT EXISTS idx_countries_status ON countries(status);

-- 3. Authoritative Data Sources
CREATE TABLE IF NOT EXISTS data_sources (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  category TEXT NOT NULL,
  base_url TEXT NOT NULL,
  portal_url TEXT NOT NULL,
  api_available BOOLEAN NOT NULL DEFAULT FALSE,
  requires_key BOOLEAN NOT NULL DEFAULT FALSE,
  license_name TEXT NOT NULL,
  attribution_text TEXT NOT NULL,
  update_cadence TEXT NOT NULL,
  last_synced_at TIMESTAMPTZ,
  last_sync_status TEXT NOT NULL DEFAULT 'idle'
);

-- 4. Health Indicators
CREATE TABLE IF NOT EXISTS indicators (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  source_code TEXT NOT NULL,
  source_id TEXT NOT NULL REFERENCES data_sources(id),
  name TEXT NOT NULL,
  domain TEXT NOT NULL,
  unit TEXT NOT NULL,
  definition TEXT NOT NULL,
  methodology TEXT NOT NULL,
  limitations TEXT NOT NULL,
  is_estimate BOOLEAN NOT NULL DEFAULT TRUE,
  higher_is_better BOOLEAN,
  latest_global_value DOUBLE PRECISION,
  latest_global_period TEXT,
  provenance TEXT NOT NULL DEFAULT 'reference_snapshot',
  last_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Indicator Observations (Time Series)
CREATE TABLE IF NOT EXISTS indicator_observations (
  id BIGSERIAL PRIMARY KEY,
  indicator_id TEXT NOT NULL REFERENCES indicators(id) ON DELETE CASCADE,
  country_code CHAR(3) NOT NULL REFERENCES countries(code) ON DELETE CASCADE,
  year INTEGER NOT NULL CHECK (year >= 1950 AND year <= 2100),
  sex TEXT NOT NULL DEFAULT 'all' CHECK (sex IN ('all','female','male')),
  value DOUBLE PRECISION,
  value_status TEXT NOT NULL DEFAULT 'estimated' CHECK (value_status IN ('reported','estimated','unavailable')),
  provenance TEXT NOT NULL DEFAULT 'reference_snapshot',
  source_id TEXT NOT NULL REFERENCES data_sources(id),
  reporting_period TEXT NOT NULL,
  retrieved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (indicator_id, country_code, year, sex, source_id)
);

CREATE INDEX IF NOT EXISTS idx_obs_lookup ON indicator_observations(indicator_id, country_code, year DESC);

-- 6. Diseases & Health Topics
CREATE TABLE IF NOT EXISTS diseases_topics (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('infectious','noncommunicable','public_health_topic')),
  summary TEXT NOT NULL,
  overview TEXT NOT NULL,
  public_health_significance TEXT NOT NULL,
  causes_and_transmission TEXT NOT NULL,
  symptoms_and_warning_signs TEXT NOT NULL,
  prevention_guidance TEXT NOT NULL,
  global_burden_context TEXT NOT NULL,
  geographic_distribution TEXT NOT NULL,
  emergency_note TEXT NOT NULL,
  references_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  reviewed_by TEXT,
  last_reviewed_at DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft','pending_review','approved','published','archived'))
);

-- 7. Research Publications
CREATE TABLE IF NOT EXISTS publications (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  authors JSONB NOT NULL DEFAULT '[]'::jsonb,
  institution TEXT NOT NULL,
  publication_date DATE NOT NULL,
  topic TEXT NOT NULL,
  geographic_relevance TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'English',
  document_type TEXT NOT NULL,
  abstract TEXT NOT NULL,
  doi TEXT,
  pmid TEXT,
  source_url TEXT NOT NULL,
  citation_text TEXT NOT NULL,
  provenance TEXT NOT NULL DEFAULT 'reference_snapshot',
  status TEXT NOT NULL DEFAULT 'published'
);

-- 8. Health Campaigns
CREATE TABLE IF NOT EXISTS campaigns (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  organizing_institution TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  target_audience TEXT NOT NULL,
  geographic_coverage TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE,
  official_url TEXT NOT NULL,
  related_topics JSONB NOT NULL DEFAULT '[]'::jsonb,
  image_url TEXT,
  status TEXT NOT NULL DEFAULT 'published'
);

-- 9. Public Health News & Surveillance Updates
CREATE TABLE IF NOT EXISTS news_articles (
  id TEXT PRIMARY KEY,
  headline TEXT NOT NULL,
  summary TEXT NOT NULL,
  publisher TEXT NOT NULL,
  published_at DATE NOT NULL,
  category TEXT NOT NULL,
  source_type TEXT NOT NULL CHECK (source_type IN ('official_announcement','research_update','third_party_reporting','editorial_summary')),
  region_or_country TEXT NOT NULL,
  original_url TEXT NOT NULL,
  verification_note TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'published'
);

-- 10. Educational Resources
CREATE TABLE IF NOT EXISTS educational_resources (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  audience TEXT NOT NULL,
  topic TEXT NOT NULL,
  summary TEXT NOT NULL,
  content TEXT NOT NULL,
  clinical_disclaimer TEXT NOT NULL,
  citations JSONB NOT NULL DEFAULT '[]'::jsonb,
  image_url TEXT,
  last_reviewed_at DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'published'
);

-- 11. User Profiles & Roles (Supabase Auth compatible)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'REGISTERED_USER' CHECK (role IN ('REGISTERED_USER','EDITOR','REVIEWER','ADMINISTRATOR','SUPER_ADMIN')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS saved_items (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL,
  item_key TEXT NOT NULL,
  label TEXT NOT NULL,
  metadata_json JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, item_type, item_key)
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGSERIAL PRIMARY KEY,
  actor_id TEXT,
  actor_email TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  details TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS newsletter_subscriptions (
  id BIGSERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  consent_confirmed BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- Row Level Security (Supabase / PostgreSQL)
-- ============================================================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users update own display_name" ON profiles FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "Users manage own saved_items" ON saved_items FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Only admins view audit logs" ON audit_logs FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('ADMINISTRATOR', 'SUPER_ADMIN'))
);
