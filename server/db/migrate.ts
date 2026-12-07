import { getDb } from './client.ts';

export function runMigrations(): void {
  const db = getDb();

  db.exec(`
    CREATE TABLE IF NOT EXISTS regions (
      id TEXT PRIMARY KEY,
      code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS countries (
      code TEXT PRIMARY KEY,
      iso2 TEXT UNIQUE NOT NULL,
      numeric_code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      region_code TEXT NOT NULL REFERENCES regions(code) ON UPDATE CASCADE,
      income_group TEXT NOT NULL,
      population INTEGER,
      population_year INTEGER,
      population_source TEXT,
      capital TEXT,
      health_system_summary TEXT NOT NULL,
      key_challenges_json TEXT NOT NULL DEFAULT '[]',
      ministry_url TEXT,
      status TEXT NOT NULL DEFAULT 'published'
    );
    CREATE INDEX IF NOT EXISTS idx_countries_region ON countries(region_code);
    CREATE INDEX IF NOT EXISTS idx_countries_status ON countries(status);

    CREATE TABLE IF NOT EXISTS data_sources (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL,
      category TEXT NOT NULL,
      base_url TEXT NOT NULL,
      portal_url TEXT NOT NULL,
      api_available INTEGER NOT NULL DEFAULT 0,
      requires_key INTEGER NOT NULL DEFAULT 0,
      license_name TEXT NOT NULL,
      attribution_text TEXT NOT NULL,
      update_cadence TEXT NOT NULL,
      last_synced_at TEXT,
      last_sync_status TEXT NOT NULL DEFAULT 'idle'
    );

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
      is_estimate INTEGER NOT NULL DEFAULT 1,
      higher_is_better INTEGER,
      latest_global_value REAL,
      latest_global_period TEXT,
      provenance TEXT NOT NULL DEFAULT 'reference_snapshot',
      last_updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS indicator_observations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      indicator_id TEXT NOT NULL REFERENCES indicators(id) ON DELETE CASCADE,
      country_code TEXT NOT NULL REFERENCES countries(code) ON DELETE CASCADE,
      year INTEGER NOT NULL,
      sex TEXT NOT NULL DEFAULT 'all',
      value REAL,
      value_status TEXT NOT NULL DEFAULT 'estimated',
      provenance TEXT NOT NULL DEFAULT 'reference_snapshot',
      source_id TEXT NOT NULL REFERENCES data_sources(id),
      reporting_period TEXT NOT NULL,
      retrieved_at TEXT NOT NULL,
      UNIQUE (indicator_id, country_code, year, sex, source_id)
    );
    CREATE INDEX IF NOT EXISTS idx_obs_lookup ON indicator_observations(indicator_id, country_code, year DESC);

    CREATE TABLE IF NOT EXISTS diseases_topics (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      summary TEXT NOT NULL,
      overview TEXT NOT NULL,
      public_health_significance TEXT NOT NULL,
      causes_and_transmission TEXT NOT NULL,
      symptoms_and_warning_signs TEXT NOT NULL,
      prevention_guidance TEXT NOT NULL,
      global_burden_context TEXT NOT NULL,
      geographic_distribution TEXT NOT NULL,
      emergency_note TEXT NOT NULL,
      references_json TEXT NOT NULL DEFAULT '[]',
      reviewed_by TEXT,
      last_reviewed_at TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'published'
    );

    CREATE TABLE IF NOT EXISTS publications (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      authors_json TEXT NOT NULL DEFAULT '[]',
      institution TEXT NOT NULL,
      publication_date TEXT NOT NULL,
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

    CREATE TABLE IF NOT EXISTS campaigns (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      organizing_institution TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      target_audience TEXT NOT NULL,
      geographic_coverage TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT,
      official_url TEXT NOT NULL,
      related_topics_json TEXT NOT NULL DEFAULT '[]',
      image_url TEXT,
      status TEXT NOT NULL DEFAULT 'published'
    );

    CREATE TABLE IF NOT EXISTS news_articles (
      id TEXT PRIMARY KEY,
      headline TEXT NOT NULL,
      summary TEXT NOT NULL,
      publisher TEXT NOT NULL,
      published_at TEXT NOT NULL,
      category TEXT NOT NULL,
      source_type TEXT NOT NULL,
      region_or_country TEXT NOT NULL,
      original_url TEXT NOT NULL,
      verification_note TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'published'
    );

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
      citations_json TEXT NOT NULL DEFAULT '[]',
      image_url TEXT,
      last_reviewed_at TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'published'
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      display_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'REGISTERED_USER',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS saved_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      item_type TEXT NOT NULL,
      item_key TEXT NOT NULL,
      label TEXT NOT NULL,
      metadata_json TEXT,
      created_at TEXT NOT NULL,
      UNIQUE (user_id, item_type, item_key)
    );

    CREATE TABLE IF NOT EXISTS user_preferences (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      language TEXT NOT NULL DEFAULT 'en',
      high_contrast INTEGER NOT NULL DEFAULT 0,
      large_text INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      actor_id TEXT,
      actor_email TEXT,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      details TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS data_import_jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source_id TEXT NOT NULL REFERENCES data_sources(id),
      status TEXT NOT NULL,
      records_imported INTEGER NOT NULL DEFAULT 0,
      summary TEXT NOT NULL,
      triggered_by TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscriptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      consent_confirmed INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS system_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runMigrations();
  console.log('SQLite migrations applied successfully.');
}
