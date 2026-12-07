import { getDb } from './client.ts';
import { runMigrations } from './migrate.ts';
import {
  REGIONS_SEED,
  DATA_SOURCES_SEED,
  COUNTRIES_SEED,
  INDICATORS_SEED,
  OBSERVATION_MATRIX,
  DISEASES_TOPICS_SEED,
  PUBLICATIONS_SEED,
  CAMPAIGNS_SEED,
  NEWS_ARTICLES_SEED,
  EDUCATIONAL_RESOURCES_SEED,
} from './seedData.ts';

export function seedDatabase(forceReseed = false): void {
  runMigrations();
  const db = getDb();

  const existingCountries = db.prepare('SELECT COUNT(*) as cnt FROM countries').get() as { cnt: number };
  if (existingCountries.cnt > 0 && !forceReseed) {
    return;
  }

  const now = new Date().toISOString();

  db.exec('BEGIN TRANSACTION;');
  try {
    const insertRegion = db.prepare(
      `INSERT OR REPLACE INTO regions (id, code, name, description) VALUES (?, ?, ?, ?)`
    );
    for (const r of REGIONS_SEED) {
      insertRegion.run(r.id, r.code, r.name, r.description);
    }

    const insertSource = db.prepare(
      `INSERT OR REPLACE INTO data_sources
       (id, name, short_name, category, base_url, portal_url, api_available, requires_key, license_name, attribution_text, update_cadence, last_synced_at, last_sync_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 'idle')`
    );
    for (const s of DATA_SOURCES_SEED) {
      insertSource.run(
        s.id,
        s.name,
        s.shortName,
        s.category,
        s.baseUrl,
        s.portalUrl,
        s.apiAvailable,
        s.requiresKey,
        s.licenseName,
        s.attributionText,
        s.updateCadence
      );
    }

    const insertCountry = db.prepare(
      `INSERT OR REPLACE INTO countries
       (code, iso2, numeric_code, name, region_code, income_group, population, population_year, population_source, capital, health_system_summary, key_challenges_json, ministry_url, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published')`
    );
    for (const c of COUNTRIES_SEED) {
      insertCountry.run(
        c.code,
        c.iso2,
        c.numericCode,
        c.name,
        c.regionCode,
        c.incomeGroup,
        c.population,
        c.populationYear,
        c.populationSource,
        c.capital,
        c.healthSystemSummary,
        JSON.stringify(c.keyChallenges),
        c.ministryUrl
      );
    }

    const insertIndicator = db.prepare(
      `INSERT OR REPLACE INTO indicators
       (id, code, source_code, source_id, name, domain, unit, definition, methodology, limitations, is_estimate, higher_is_better, latest_global_value, latest_global_period, provenance, last_updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const ind of INDICATORS_SEED) {
      insertIndicator.run(
        ind.id,
        ind.code,
        ind.sourceCode,
        ind.sourceId,
        ind.name,
        ind.domain,
        ind.unit,
        ind.definition,
        ind.methodology,
        ind.limitations,
        ind.isEstimate,
        ind.higherIsBetter,
        ind.latestGlobalValue,
        ind.latestGlobalPeriod,
        ind.provenance,
        now
      );
    }

    const insertObs = db.prepare(
      `INSERT OR IGNORE INTO indicator_observations
       (indicator_id, country_code, year, sex, value, value_status, provenance, source_id, reporting_period, retrieved_at)
       VALUES (?, ?, ?, 'all', ?, ?, 'reference_snapshot', ?, ?, ?)`
    );

    for (const row of OBSERVATION_MATRIX) {
      const [
        code,
        le2018,
        le2020,
        le2022,
        mmr2020,
        u5m2018,
        u5m2022,
        dtp2018,
        dtp2022,
        hexp2021,
        uhc2021,
        tb2022,
        malaria2022,
      ] = row;

      // Life expectancy 2018, 2020, 2022
      insertObs.run('life-expectancy', code, 2018, le2018, 'estimated', 'world-bank', '2018', now);
      insertObs.run('life-expectancy', code, 2020, le2020, 'estimated', 'world-bank', '2020', now);
      insertObs.run('life-expectancy', code, 2022, le2022, 'estimated', 'world-bank', '2022', now);

      // Maternal mortality 2020
      insertObs.run('maternal-mortality', code, 2020, mmr2020, 'estimated', 'who-gho', '2020', now);

      // Under-five mortality 2018, 2022
      insertObs.run('under5-mortality', code, 2018, u5m2018, 'estimated', 'unicef-data', '2018', now);
      insertObs.run('under5-mortality', code, 2022, u5m2022, 'estimated', 'unicef-data', '2022', now);

      // DTP3 immunization 2018, 2022
      insertObs.run('dtp3-immunization', code, 2018, dtp2018, 'estimated', 'unicef-data', '2018', now);
      insertObs.run('dtp3-immunization', code, 2022, dtp2022, 'estimated', 'unicef-data', '2022', now);

      // Current health expenditure 2021
      insertObs.run('health-expenditure-gdp', code, 2021, hexp2021, 'reported', 'world-bank', '2021', now);

      // UHC service index 2021
      insertObs.run('uhc-service-index', code, 2021, uhc2021, 'estimated', 'who-gho', '2021', now);

      // TB incidence 2022
      insertObs.run('tb-incidence', code, 2022, tb2022, 'estimated', 'who-gho', '2022', now);

      // Malaria incidence 2022 (explicitly mark unavailable if null—never fake zero)
      insertObs.run(
        'malaria-incidence',
        code,
        2022,
        malaria2022,
        malaria2022 === null ? 'unavailable' : 'estimated',
        'who-gho',
        '2022',
        now
      );
    }

    const insertTopic = db.prepare(
      `INSERT OR REPLACE INTO diseases_topics
       (id, slug, name, category, summary, overview, public_health_significance, causes_and_transmission, symptoms_and_warning_signs, prevention_guidance, global_burden_context, geographic_distribution, emergency_note, references_json, reviewed_by, last_reviewed_at, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published')`
    );
    for (const d of DISEASES_TOPICS_SEED) {
      insertTopic.run(
        d.id,
        d.slug,
        d.name,
        d.category,
        d.summary,
        d.overview,
        d.publicHealthSignificance,
        d.causesAndTransmission,
        d.symptomsAndWarningSigns,
        d.preventionGuidance,
        d.globalBurdenContext,
        d.geographicDistribution,
        d.emergencyNote,
        JSON.stringify(d.references),
        d.reviewedBy,
        d.lastReviewedAt
      );
    }

    const insertPub = db.prepare(
      `INSERT OR REPLACE INTO publications
       (id, title, authors_json, institution, publication_date, topic, geographic_relevance, language, document_type, abstract, doi, pmid, source_url, citation_text, provenance, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published')`
    );
    for (const p of PUBLICATIONS_SEED) {
      insertPub.run(
        p.id,
        p.title,
        JSON.stringify(p.authors),
        p.institution,
        p.publicationDate,
        p.topic,
        p.geographicRelevance,
        p.language,
        p.documentType,
        p.abstract,
        p.doi,
        p.pmid,
        p.sourceUrl,
        p.citationText,
        p.provenance
      );
    }

    const insertCampaign = db.prepare(
      `INSERT OR REPLACE INTO campaigns
       (id, title, organizing_institution, category, description, target_audience, geographic_coverage, start_date, end_date, official_url, related_topics_json, image_url, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published')`
    );
    for (const c of CAMPAIGNS_SEED) {
      insertCampaign.run(
        c.id,
        c.title,
        c.organizingInstitution,
        c.category,
        c.description,
        c.targetAudience,
        c.geographicCoverage,
        c.startDate,
        c.endDate,
        c.officialUrl,
        JSON.stringify(c.relatedTopics),
        c.imageUrl
      );
    }

    const insertNews = db.prepare(
      `INSERT OR REPLACE INTO news_articles
       (id, headline, summary, publisher, published_at, category, source_type, region_or_country, original_url, verification_note, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published')`
    );
    for (const n of NEWS_ARTICLES_SEED) {
      insertNews.run(
        n.id,
        n.headline,
        n.summary,
        n.publisher,
        n.publishedAt,
        n.category,
        n.sourceType,
        n.regionOrCountry,
        n.originalUrl,
        n.verificationNote
      );
    }

    const insertEdu = db.prepare(
      `INSERT OR REPLACE INTO educational_resources
       (id, slug, title, resource_type, audience, topic, summary, content, clinical_disclaimer, citations_json, image_url, last_reviewed_at, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published')`
    );
    for (const e of EDUCATIONAL_RESOURCES_SEED) {
      insertEdu.run(
        e.id,
        e.slug,
        e.title,
        e.resourceType,
        e.audience,
        e.topic,
        e.summary,
        e.content,
        e.clinicalDisclaimer,
        JSON.stringify(e.citations),
        e.imageUrl,
        e.lastReviewedAt
      );
    }

    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase(true);
  console.log('Database seeded with reference baseline datasets.');
}
