import { z } from 'zod';
import { getDb } from '../db/client.ts';
import { fetchWorldBankIndicatorSeries } from '../providers/worldBankProvider.ts';
import { fetchWhoGhoSeries, WHO_INDICATOR_CODE_MAP } from '../providers/whoProvider.ts';

export async function syncExternalProvider(
  sourceId: 'world-bank' | 'who-gho',
  triggeredBy: string
): Promise<{
  ok: boolean;
  recordsImported: number;
  summary: string;
}> {
  const db = getDb();
  const now = new Date().toISOString();

  const countries = db.prepare(`SELECT code FROM countries WHERE status = 'published'`).all() as Array<{
    code: string;
  }>;
  const countryCodes = countries.map((c) => c.code);
  const countrySet = new Set(countryCodes);

  let recordsImported = 0;
  let errors: string[] = [];

  if (sourceId === 'world-bank') {
    const wbIndicators = db
      .prepare(`SELECT id, source_code FROM indicators WHERE source_id = 'world-bank'`)
      .all() as Array<{ id: string; source_code: string }>;

    const upsertObs = db.prepare(
      `INSERT INTO indicator_observations
       (indicator_id, country_code, year, sex, value, value_status, provenance, source_id, reporting_period, retrieved_at)
       VALUES (?, ?, ?, 'all', ?, ?, 'live_api', 'world-bank', ?, ?)
       ON CONFLICT(indicator_id, country_code, year, sex, source_id)
       DO UPDATE SET value = excluded.value, value_status = excluded.value_status, provenance = 'live_api', retrieved_at = excluded.retrieved_at`
    );

    for (const ind of wbIndicators) {
      const res = await fetchWorldBankIndicatorSeries(ind.source_code, countryCodes, '2016:2024');
      if (!res.ok) {
        errors.push(`${ind.id}: ${res.error}`);
        continue;
      }
      db.exec('BEGIN TRANSACTION;');
      try {
        for (const obs of res.observations) {
          if (!countrySet.has(obs.countryCode)) continue;
          const rounded = obs.value !== null ? Number(obs.value.toFixed(2)) : null;
          upsertObs.run(
            ind.id,
            obs.countryCode,
            obs.year,
            rounded,
            rounded === null ? 'unavailable' : 'estimated',
            String(obs.year),
            now
          );
          if (rounded !== null) recordsImported++;
        }
        db.exec('COMMIT;');
      } catch (err) {
        db.exec('ROLLBACK;');
        errors.push(`${ind.id}: DB write error`);
      }
    }
  } else if (sourceId === 'who-gho') {
    const upsertObs = db.prepare(
      `INSERT INTO indicator_observations
       (indicator_id, country_code, year, sex, value, value_status, provenance, source_id, reporting_period, retrieved_at)
       VALUES (?, ?, ?, 'all', ?, ?, 'live_api', 'who-gho', ?, ?)
       ON CONFLICT(indicator_id, country_code, year, sex, source_id)
       DO UPDATE SET value = excluded.value, value_status = excluded.value_status, provenance = 'live_api', retrieved_at = excluded.retrieved_at`
    );

    for (const [indicatorId, whoCode] of Object.entries(WHO_INDICATOR_CODE_MAP)) {
      const res = await fetchWhoGhoSeries(whoCode, countrySet);
      if (!res.ok) {
        errors.push(`${indicatorId}: ${res.error}`);
        continue;
      }
      db.exec('BEGIN TRANSACTION;');
      try {
        for (const obs of res.observations) {
          upsertObs.run(
            indicatorId,
            obs.countryCode,
            obs.year,
            obs.value,
            obs.value === null ? 'unavailable' : 'estimated',
            String(obs.year),
            now
          );
          if (obs.value !== null) recordsImported++;
        }
        db.exec('COMMIT;');
      } catch {
        db.exec('ROLLBACK;');
        errors.push(`${indicatorId}: DB write error`);
      }
    }
  }

  const ok = errors.length === 0 && recordsImported > 0;
  const syncStatus = ok ? 'ok' : recordsImported > 0 ? 'degraded' : 'offline';
  const summary = ok
    ? `Synchronized ${recordsImported} live observations from ${sourceId}.`
    : `Sync completed with status=${syncStatus} (${recordsImported} records imported). ${errors.join('; ')}`;

  db.prepare(`UPDATE data_sources SET last_synced_at = ?, last_sync_status = ? WHERE id = ?`).run(
    now,
    syncStatus,
    sourceId
  );

  db.prepare(
    `INSERT INTO data_import_jobs (source_id, status, records_imported, summary, triggered_by, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(sourceId, syncStatus, recordsImported, summary, triggeredBy, now);

  return { ok, recordsImported, summary };
}

export const ImportObservationBatchSchema = z.object({
  sourceId: z.string().min(2).max(40),
  observations: z
    .array(
      z.object({
        indicatorId: z.string().min(2),
        countryCode: z.string().length(3),
        year: z.number().int().min(1950).max(2030),
        value: z.number().nullable(),
        valueStatus: z.enum(['reported', 'estimated', 'unavailable']),
        reportingPeriod: z.string().min(4).max(20),
      })
    )
    .min(1)
    .max(500),
});

export function importValidatedObservations(
  payload: z.infer<typeof ImportObservationBatchSchema>,
  actorEmail: string
): { imported: number; skipped: number } {
  const db = getDb();
  const now = new Date().toISOString();

  const sourceExists = db.prepare(`SELECT id FROM data_sources WHERE id = ?`).get(payload.sourceId);
  if (!sourceExists) {
    throw new Error(`Unknown data source: ${payload.sourceId}`);
  }

  const checkInd = db.prepare(`SELECT id FROM indicators WHERE id = ?`);
  const checkCountry = db.prepare(`SELECT code FROM countries WHERE code = ?`);
  const upsert = db.prepare(
    `INSERT INTO indicator_observations
     (indicator_id, country_code, year, sex, value, value_status, provenance, source_id, reporting_period, retrieved_at)
     VALUES (?, ?, ?, 'all', ?, ?, 'imported_dataset', ?, ?, ?)
     ON CONFLICT(indicator_id, country_code, year, sex, source_id)
     DO UPDATE SET value = excluded.value, value_status = excluded.value_status, provenance = 'imported_dataset', reporting_period = excluded.reporting_period, retrieved_at = excluded.retrieved_at`
  );

  let imported = 0;
  let skipped = 0;

  db.exec('BEGIN TRANSACTION;');
  try {
    for (const row of payload.observations) {
      const upperCountry = row.countryCode.toUpperCase();
      if (!checkInd.get(row.indicatorId) || !checkCountry.get(upperCountry)) {
        skipped++;
        continue;
      }
      upsert.run(
        row.indicatorId,
        upperCountry,
        row.year,
        row.valueStatus === 'unavailable' ? null : row.value,
        row.valueStatus,
        payload.sourceId,
        row.reportingPeriod,
        now
      );
      imported++;
    }

    db.prepare(
      `INSERT INTO data_import_jobs (source_id, status, records_imported, summary, triggered_by, created_at)
       VALUES (?, 'ok', ?, ?, ?, ?)`
    ).run(
      payload.sourceId,
      imported,
      `Validated JSON/CSV import: ${imported} stored, ${skipped} skipped.`,
      actorEmail,
      now
    );

    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }

  return { imported, skipped };
}
