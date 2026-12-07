import { z } from 'zod';
import { fetchAllowlistedJson } from './httpClient.ts';

const WhoODataRowSchema = z.object({
  IndicatorCode: z.string(),
  SpatialDim: z.string().nullable().optional(),
  SpatialDimType: z.string().nullable().optional(),
  TimeDim: z.number().nullable().optional(),
  Dim1: z.string().nullable().optional(),
  NumericValue: z.number().nullable().optional(),
});

const WhoODataResponseSchema = z.object({
  value: z.array(WhoODataRowSchema),
});

export interface NormalizedWhoObservation {
  countryCode: string;
  indicatorCode: string;
  year: number;
  value: number | null;
}

// Mapping between internal indicator IDs and WHO GHO OData indicator codes
export const WHO_INDICATOR_CODE_MAP: Record<string, string> = {
  'maternal-mortality': 'MDG_0000000026',
  'uhc-service-index': 'UHC_INDEX_REPORTED',
  'tb-incidence': 'MDG_0000000020',
  'malaria-incidence': 'MALARIA_EST_INCIDENCE',
};

export async function fetchWhoGhoSeries(
  whoCode: string,
  allowedCountryCodes: Set<string>
): Promise<{
  ok: boolean;
  observations: NormalizedWhoObservation[];
  error?: string;
}> {
  if (process.env.ENABLE_LIVE_EXTERNAL_SYNC === 'false') {
    return { ok: false, observations: [], error: 'Live external sync disabled by configuration' };
  }

  const base = process.env.WHO_GHO_API_BASE || 'https://ghoapi.azureedge.net/api';
  const url = `${base}/${encodeURIComponent(whoCode)}?$filter=TimeDim%20ge%202016&$top=400`;

  const result = await fetchAllowlistedJson<unknown>(url, { timeoutMs: 7500, retries: 1 });
  if (!result.ok || !result.data) {
    return { ok: false, observations: [], error: result.error || 'WHO GHO OData API unavailable' };
  }

  const parsed = WhoODataResponseSchema.safeParse(result.data);
  if (!parsed.success) {
    return { ok: false, observations: [], error: 'Unexpected WHO GHO OData payload' };
  }

  const observations: NormalizedWhoObservation[] = [];
  for (const row of parsed.data.value) {
    if (
      row.SpatialDimType === 'COUNTRY' &&
      row.SpatialDim &&
      allowedCountryCodes.has(row.SpatialDim) &&
      typeof row.TimeDim === 'number' &&
      (!row.Dim1 || row.Dim1 === 'SEX_BTSX' || row.Dim1 === 'BTSX')
    ) {
      observations.push({
        countryCode: row.SpatialDim,
        indicatorCode: row.IndicatorCode,
        year: row.TimeDim,
        value: typeof row.NumericValue === 'number' ? Number(row.NumericValue.toFixed(2)) : null,
      });
    }
  }

  return { ok: true, observations };
}
