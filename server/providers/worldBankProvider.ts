import { z } from 'zod';
import { fetchAllowlistedJson } from './httpClient.ts';

const WorldBankRowSchema = z.object({
  indicator: z.object({ id: z.string(), value: z.string() }),
  country: z.object({ id: z.string(), value: z.string() }),
  countryiso3code: z.string(),
  date: z.string(),
  value: z.number().nullable(),
});

const WorldBankResponseSchema = z.tuple([
  z.object({
    page: z.number(),
    pages: z.number(),
    total: z.number(),
  }),
  z.array(WorldBankRowSchema).nullable(),
]);

export interface NormalizedWorldBankObservation {
  countryCode: string;
  indicatorCode: string;
  year: number;
  value: number | null;
}

export async function fetchWorldBankIndicatorSeries(
  wbIndicatorCode: string,
  countryIso3List: string[],
  dateRange = '2016:2024'
): Promise<{
  ok: boolean;
  observations: NormalizedWorldBankObservation[];
  error?: string;
}> {
  if (process.env.ENABLE_LIVE_EXTERNAL_SYNC === 'false') {
    return { ok: false, observations: [], error: 'Live external sync disabled by configuration' };
  }

  const base = process.env.WORLDBANK_API_BASE || 'https://api.worldbank.org/v2';
  const joinedCountries = countryIso3List.map((c) => encodeURIComponent(c)).join(';');
  const url = `${base}/country/${joinedCountries}/indicator/${encodeURIComponent(
    wbIndicatorCode
  )}?format=json&date=${encodeURIComponent(dateRange)}&per_page=500`;

  const result = await fetchAllowlistedJson<unknown>(url, { timeoutMs: 7000, retries: 1 });
  if (!result.ok || !result.data) {
    return { ok: false, observations: [], error: result.error || 'World Bank API unavailable' };
  }

  const parsed = WorldBankResponseSchema.safeParse(result.data);
  if (!parsed.success || !parsed.data[1]) {
    return { ok: false, observations: [], error: 'Unexpected World Bank API response structure' };
  }

  const observations: NormalizedWorldBankObservation[] = [];
  for (const row of parsed.data[1]) {
    const yearNum = Number.parseInt(row.date, 10);
    if (!Number.isFinite(yearNum) || !row.countryiso3code || row.countryiso3code.length !== 3) {
      continue;
    }
    observations.push({
      countryCode: row.countryiso3code.toUpperCase(),
      indicatorCode: row.indicator.id,
      year: yearNum,
      value: row.value,
    });
  }

  return { ok: true, observations };
}
