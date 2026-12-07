import { Router } from 'express';
import { getDb } from '../db/client.ts';

const router = Router();

router.get('/health', (_req, res) => {
  const db = getDb();
  const countryCount = (db.prepare(`SELECT COUNT(*) as cnt FROM countries`).get() as { cnt: number }).cnt;
  const obsCount = (db.prepare(`SELECT COUNT(*) as cnt FROM indicator_observations`).get() as { cnt: number }).cnt;
  res.json({
    status: 'ok',
    service: 'global-health-intelligence-api',
    timestamp: new Date().toISOString(),
    database: {
      engine: 'sqlite',
      countries: countryCount,
      observations: obsCount,
    },
  });
});

router.get('/regions', (_req, res) => {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT r.id, r.code, r.name, r.description,
              (SELECT COUNT(*) FROM countries c WHERE c.region_code = r.code AND c.status = 'published') as countryCount
       FROM regions r
       ORDER BY r.name ASC`
    )
    .all();
  res.json({ regions: rows });
});

router.get('/data-sources', (_req, res) => {
  const db = getDb();
  const rows = db.prepare(`SELECT * FROM data_sources ORDER BY name ASC`).all() as Array<Record<string, unknown>>;
  res.json({
    sources: rows.map((r) => ({
      id: r.id,
      name: r.name,
      shortName: r.short_name,
      category: r.category,
      baseUrl: r.base_url,
      portalUrl: r.portal_url,
      apiAvailable: Boolean(r.api_available),
      requiresKey: Boolean(r.requires_key),
      licenseName: r.license_name,
      attributionText: r.attribution_text,
      updateCadence: r.update_cadence,
      lastSyncedAt: r.last_synced_at,
      lastSyncStatus: r.last_sync_status,
    })),
  });
});

router.get('/indicators', (req, res) => {
  const db = getDb();
  const domain = typeof req.query.domain === 'string' ? req.query.domain.trim() : '';

  let sql = `
    SELECT i.*, ds.short_name as source_name
    FROM indicators i
    JOIN data_sources ds ON ds.id = i.source_id
  `;
  const params: string[] = [];
  if (domain && domain !== 'all') {
    sql += ` WHERE i.domain = ?`;
    params.push(domain);
  }
  sql += ` ORDER BY i.domain ASC, i.name ASC`;

  const rows = db.prepare(sql).all(...params) as Array<Record<string, unknown>>;
  res.json({
    indicators: rows.map((r) => ({
      id: r.id,
      code: r.code,
      sourceCode: r.source_code,
      sourceId: r.source_id,
      sourceName: r.source_name,
      name: r.name,
      domain: r.domain,
      unit: r.unit,
      definition: r.definition,
      methodology: r.methodology,
      limitations: r.limitations,
      isEstimate: Boolean(r.is_estimate),
      higherIsBetter: r.higher_is_better === null ? null : Boolean(r.higher_is_better),
      latestGlobalValue: r.latest_global_value,
      latestGlobalPeriod: r.latest_global_period,
      provenance: r.provenance,
      lastUpdatedAt: r.last_updated_at,
    })),
  });
});

router.get('/indicators/:id', (req, res) => {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT i.*, ds.name as source_full_name, ds.short_name as source_name, ds.portal_url, ds.license_name
       FROM indicators i
       JOIN data_sources ds ON ds.id = i.source_id
       WHERE i.id = ?`
    )
    .get(req.params.id) as Record<string, unknown> | undefined;

  if (!row) {
    res.status(404).json({ error: 'Indicator not found' });
    return;
  }

  const observations = db
    .prepare(
      `SELECT o.*, c.name as country_name, c.region_code, ds.short_name as source_name
       FROM indicator_observations o
       JOIN countries c ON c.code = o.country_code
       JOIN data_sources ds ON ds.id = o.source_id
       WHERE o.indicator_id = ? AND c.status = 'published'
       ORDER BY o.year DESC, c.name ASC`
    )
    .all(req.params.id);

  res.json({
    indicator: {
      id: row.id,
      code: row.code,
      sourceCode: row.source_code,
      sourceId: row.source_id,
      sourceName: row.source_name,
      sourceFullName: row.source_full_name,
      sourcePortalUrl: row.portal_url,
      licenseName: row.license_name,
      name: row.name,
      domain: row.domain,
      unit: row.unit,
      definition: row.definition,
      methodology: row.methodology,
      limitations: row.limitations,
      isEstimate: Boolean(row.is_estimate),
      higherIsBetter: row.higher_is_better === null ? null : Boolean(row.higher_is_better),
      latestGlobalValue: row.latest_global_value,
      latestGlobalPeriod: row.latest_global_period,
      provenance: row.provenance,
      lastUpdatedAt: row.last_updated_at,
    },
    observations,
  });
});

router.get('/observations', (req, res) => {
  const db = getDb();
  const indicatorId = typeof req.query.indicatorId === 'string' ? req.query.indicatorId.trim() : '';
  const regionCode = typeof req.query.region === 'string' ? req.query.region.trim() : '';
  const countryCode = typeof req.query.country === 'string' ? req.query.country.trim().toUpperCase() : '';
  const year = typeof req.query.year === 'string' ? Number.parseInt(req.query.year, 10) : null;
  const fromYear = typeof req.query.fromYear === 'string' ? Number.parseInt(req.query.fromYear, 10) : null;
  const toYear = typeof req.query.toYear === 'string' ? Number.parseInt(req.query.toYear, 10) : null;

  const conditions: string[] = [`c.status = 'published'`];
  const params: Array<string | number> = [];

  if (indicatorId) {
    conditions.push(`o.indicator_id = ?`);
    params.push(indicatorId);
  }
  if (regionCode && regionCode !== 'ALL') {
    conditions.push(`c.region_code = ?`);
    params.push(regionCode);
  }
  if (countryCode) {
    conditions.push(`o.country_code = ?`);
    params.push(countryCode);
  }
  if (year && Number.isFinite(year)) {
    conditions.push(`o.year = ?`);
    params.push(year);
  }
  if (fromYear && Number.isFinite(fromYear)) {
    conditions.push(`o.year >= ?`);
    params.push(fromYear);
  }
  if (toYear && Number.isFinite(toYear)) {
    conditions.push(`o.year <= ?`);
    params.push(toYear);
  }

  const sql = `
    SELECT o.id, o.indicator_id as indicatorId, o.country_code as countryCode,
           c.name as countryName, c.region_code as regionCode, c.numeric_code as numericCode,
           o.year, o.sex, o.value, o.value_status as valueStatus, o.provenance,
           o.source_id as sourceId, ds.short_name as sourceName,
           o.reporting_period as reportingPeriod, o.retrieved_at as retrievedAt
    FROM indicator_observations o
    JOIN countries c ON c.code = o.country_code
    JOIN data_sources ds ON ds.id = o.source_id
    WHERE ${conditions.join(' AND ')}
    ORDER BY o.year DESC, c.name ASC
    LIMIT 1000
  `;

  const rows = db.prepare(sql).all(...params);
  res.json({ observations: rows });
});

router.get('/countries', (req, res) => {
  const db = getDb();
  const region = typeof req.query.region === 'string' ? req.query.region.trim() : '';
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const sort = typeof req.query.sort === 'string' ? req.query.sort : 'name';
  const page = Math.max(1, Number.parseInt(String(req.query.page || '1'), 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(String(req.query.limit || '50'), 10) || 50));
  const offset = (page - 1) * limit;

  const conditions: string[] = [`c.status = 'published'`];
  const params: Array<string | number> = [];

  if (region && region !== 'ALL') {
    conditions.push(`c.region_code = ?`);
    params.push(region);
  }
  if (q) {
    conditions.push(`(LOWER(c.name) LIKE ? OR LOWER(c.code) LIKE ? OR LOWER(COALESCE(c.capital, '')) LIKE ?)`);
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }

  const orderClause =
    sort === 'population'
      ? `c.population DESC NULLS LAST`
      : sort === 'region'
        ? `r.name ASC, c.name ASC`
        : `c.name ASC`;

  const countRow = db
    .prepare(
      `SELECT COUNT(*) as total FROM countries c JOIN regions r ON r.code = c.region_code WHERE ${conditions.join(' AND ')}`
    )
    .get(...params) as { total: number };

  const rows = db
    .prepare(
      `SELECT c.*, r.name as region_name,
              (SELECT o.value FROM indicator_observations o WHERE o.country_code = c.code AND o.indicator_id = 'life-expectancy' AND o.value IS NOT NULL ORDER BY o.year DESC LIMIT 1) as latest_life_expectancy,
              (SELECT o.year FROM indicator_observations o WHERE o.country_code = c.code AND o.indicator_id = 'life-expectancy' AND o.value IS NOT NULL ORDER BY o.year DESC LIMIT 1) as latest_life_expectancy_year,
              (SELECT o.value FROM indicator_observations o WHERE o.country_code = c.code AND o.indicator_id = 'uhc-service-index' AND o.value IS NOT NULL ORDER BY o.year DESC LIMIT 1) as latest_uhc_index,
              (SELECT o.value FROM indicator_observations o WHERE o.country_code = c.code AND o.indicator_id = 'dtp3-immunization' AND o.value IS NOT NULL ORDER BY o.year DESC LIMIT 1) as latest_dtp3
       FROM countries c
       JOIN regions r ON r.code = c.region_code
       WHERE ${conditions.join(' AND ')}
       ORDER BY ${orderClause}
       LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset) as Array<Record<string, unknown>>;

  res.json({
    total: countRow.total,
    page,
    limit,
    countries: rows.map((r) => ({
      code: r.code,
      iso2: r.iso2,
      numericCode: r.numeric_code,
      name: r.name,
      regionCode: r.region_code,
      regionName: r.region_name,
      incomeGroup: r.income_group,
      population: r.population,
      populationYear: r.population_year,
      populationSource: r.population_source,
      capital: r.capital,
      healthSystemSummary: r.health_system_summary,
      keyChallenges: JSON.parse(String(r.key_challenges_json || '[]')),
      ministryUrl: r.ministry_url,
      status: r.status,
      latestLifeExpectancy: r.latest_life_expectancy,
      latestLifeExpectancyYear: r.latest_life_expectancy_year,
      latestUhcIndex: r.latest_uhc_index,
      latestDtp3: r.latest_dtp3,
    })),
  });
});

router.get('/countries/compare', (req, res) => {
  const rawCodes = typeof req.query.codes === 'string' ? req.query.codes : '';
  const codes = Array.from(
    new Set(
      rawCodes
        .split(',')
        .map((c) => c.trim().toUpperCase())
        .filter((c) => /^[A-Z]{3}$/.test(c))
    )
  ).slice(0, 6);

  if (codes.length === 0) {
    res.json({ countries: [], indicators: [], observations: [] });
    return;
  }

  const db = getDb();
  const placeholders = codes.map(() => '?').join(',');

  const countries = db
    .prepare(
      `SELECT c.*, r.name as region_name FROM countries c JOIN regions r ON r.code = c.region_code
       WHERE c.code IN (${placeholders}) AND c.status = 'published'`
    )
    .all(...codes) as Array<Record<string, unknown>>;

  const indicators = db
    .prepare(`SELECT i.*, ds.short_name as source_name FROM indicators i JOIN data_sources ds ON ds.id = i.source_id ORDER BY i.domain, i.name`)
    .all();

  const observations = db
    .prepare(
      `SELECT o.indicator_id as indicatorId, o.country_code as countryCode, o.year, o.value,
              o.value_status as valueStatus, o.provenance, o.reporting_period as reportingPeriod,
              ds.short_name as sourceName
       FROM indicator_observations o
       JOIN data_sources ds ON ds.id = o.source_id
       WHERE o.country_code IN (${placeholders})
       ORDER BY o.year ASC`
    )
    .all(...codes);

  res.json({
    countries: countries.map((r) => ({
      code: r.code,
      iso2: r.iso2,
      numericCode: r.numeric_code,
      name: r.name,
      regionCode: r.region_code,
      regionName: r.region_name,
      incomeGroup: r.income_group,
      population: r.population,
      populationYear: r.population_year,
      populationSource: r.population_source,
      capital: r.capital,
      healthSystemSummary: r.health_system_summary,
      keyChallenges: JSON.parse(String(r.key_challenges_json || '[]')),
      ministryUrl: r.ministry_url,
    })),
    indicators,
    observations,
  });
});

router.get('/countries/:code', (req, res) => {
  const code = req.params.code.toUpperCase();
  const db = getDb();

  const r = db
    .prepare(
      `SELECT c.*, r.name as region_name FROM countries c
       JOIN regions r ON r.code = c.region_code
       WHERE c.code = ? AND c.status = 'published'`
    )
    .get(code) as Record<string, unknown> | undefined;

  if (!r) {
    res.status(404).json({ error: 'Country profile not found' });
    return;
  }

  const observations = db
    .prepare(
      `SELECT o.id, o.indicator_id as indicatorId, i.name as indicatorName, i.domain, i.unit,
              o.year, o.value, o.value_status as valueStatus, o.provenance,
              o.reporting_period as reportingPeriod, ds.short_name as sourceName, i.methodology, i.limitations
       FROM indicator_observations o
       JOIN indicators i ON i.id = o.indicator_id
       JOIN data_sources ds ON ds.id = o.source_id
       WHERE o.country_code = ?
       ORDER BY i.domain ASC, o.year DESC`
    )
    .all(code);

  res.json({
    country: {
      code: r.code,
      iso2: r.iso2,
      numericCode: r.numeric_code,
      name: r.name,
      regionCode: r.region_code,
      regionName: r.region_name,
      incomeGroup: r.income_group,
      population: r.population,
      populationYear: r.population_year,
      populationSource: r.population_source,
      capital: r.capital,
      healthSystemSummary: r.health_system_summary,
      keyChallenges: JSON.parse(String(r.key_challenges_json || '[]')),
      ministryUrl: r.ministry_url,
      status: r.status,
    },
    observations,
  });
});

export default router;
