import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import { Download, Bookmark, Info } from 'lucide-react';
import { ghiApi } from '../services/api.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { WorldHealthMap, type MapObservationPoint } from '../components/WorldHealthMap.tsx';
import { ProvenanceLabel } from '../components/ProvenanceLabel.tsx';
import type { Indicator, IndicatorObservation, Region } from '../../shared/types.ts';

const LINE_COLORS = ['#0F2537', '#1E40AF', '#0F766E', '#B45309', '#7C3AED'];

export const DashboardPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();

  const [indicators, setIndicators] = useState<Indicator[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [observations, setObservations] = useState<Array<IndicatorObservation & { numericCode?: string }>>([]);
  const [selectedIndicatorId, setSelectedIndicatorId] = useState(
    searchParams.get('indicator') || 'life-expectancy'
  );
  const [selectedRegion, setSelectedRegion] = useState(searchParams.get('region') || 'ALL');
  const [selectedYear, setSelectedYear] = useState<number | 'latest'>('latest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bookmarkNote, setBookmarkNote] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([ghiApi.getIndicators(), ghiApi.getRegions()])
      .then(([indRes, regRes]) => {
        setIndicators(indRes.indicators);
        setRegions(regRes.regions);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load metadata'));
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    ghiApi
      .getObservations({
        indicatorId: selectedIndicatorId,
        region: selectedRegion,
      })
      .then((res) => {
        setObservations(res.observations);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load observations'))
      .finally(() => setLoading(false));
  }, [selectedIndicatorId, selectedRegion]);

  const activeIndicator = useMemo(
    () => indicators.find((i) => i.id === selectedIndicatorId) || null,
    [indicators, selectedIndicatorId]
  );

  const availableYears = useMemo(() => {
    const years = Array.from(new Set(observations.map((o) => o.year))).sort((a, b) => b - a);
    return years;
  }, [observations]);

  const effectiveYear = useMemo(() => {
    if (selectedYear === 'latest') return availableYears[0] ?? 2022;
    return availableYears.includes(selectedYear) ? selectedYear : availableYears[0] ?? 2022;
  }, [selectedYear, availableYears]);

  const yearObservations = useMemo(
    () => observations.filter((o) => o.year === effectiveYear),
    [observations, effectiveYear]
  );

  const mapPoints: MapObservationPoint[] = useMemo(
    () =>
      yearObservations.map((o) => ({
        countryCode: o.countryCode,
        countryName: o.countryName || o.countryCode,
        numericCode: o.numericCode || '',
        regionCode: o.regionCode || '',
        value: o.value,
        valueStatus: o.valueStatus,
        provenance: o.provenance,
        reportingPeriod: o.reportingPeriod,
        sourceName: o.sourceName || o.sourceId,
      })),
    [yearObservations]
  );

  const numericRanked = useMemo(
    () =>
      yearObservations
        .filter((o) => o.value !== null && o.valueStatus !== 'unavailable')
        .sort((a, b) => (b.value ?? 0) - (a.value ?? 0)),
    [yearObservations]
  );

  const unavailableCountries = useMemo(
    () => yearObservations.filter((o) => o.value === null || o.valueStatus === 'unavailable'),
    [yearObservations]
  );

  // Build multi-year line chart series for up to 5 representative countries in the filtered set
  const trendChart = useMemo(() => {
    const yearsAsc = [...availableYears].sort((a, b) => a - b);
    const countryCodes = Array.from(
      new Set(
        observations
          .filter((o) => o.value !== null && o.valueStatus !== 'unavailable')
          .map((o) => o.countryCode)
      )
    ).slice(0, 5);

    const countryNames = new Map<string, string>();
    for (const o of observations) {
      countryNames.set(o.countryCode, o.countryName || o.countryCode);
    }

    const data = yearsAsc.map((yr) => {
      const point: Record<string, string | number | null> = { year: String(yr) };
      for (const code of countryCodes) {
        const match = observations.find((o) => o.countryCode === code && o.year === yr);
        point[code] = match && match.value !== null && match.valueStatus !== 'unavailable' ? match.value : null;
      }
      return point;
    });

    return { data, countryCodes, countryNames };
  }, [observations, availableYears]);

  function handleExportCsv() {
    const header = 'CountryCode,CountryName,Region,Indicator,Year,Value,Unit,Status,Source,Provenance\n';
    const rows = yearObservations
      .map((o) =>
        [
          o.countryCode,
          `"${(o.countryName || '').replace(/"/g, '""')}"`,
          o.regionCode || '',
          `"${(activeIndicator?.name || selectedIndicatorId).replace(/"/g, '""')}"`,
          o.year,
          o.value === null ? 'UNAVAILABLE' : o.value,
          `"${activeIndicator?.unit || ''}"`,
          o.valueStatus,
          `"${o.sourceName || o.sourceId}"`,
          o.provenance,
        ].join(',')
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ghi-${selectedIndicatorId}-${effectiveYear}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleBookmarkIndicator() {
    if (!token || !activeIndicator) {
      navigate('/auth');
      return;
    }
    try {
      await ghiApi.addBookmark(token, {
        itemType: 'indicator',
        itemKey: activeIndicator.id,
        label: activeIndicator.name,
      });
      setBookmarkNote('Saved indicator to your portal account.');
    } catch {
      setBookmarkNote('Unable to save indicator.');
    }
  }

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E0D8] pb-6">
        <div>
          <p className="text-xs font-medium text-[#0F766E]">Global Health Observatory</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0F2537] mt-1">
            Interactive Global Health Dashboard
          </h1>
          <p className="text-sm text-[#475569] mt-2 max-w-3xl">
            Analyze verified indicator series by country, geographic region, and reporting period. Missing observations are explicitly marked rather than coerced to zero.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleBookmarkIndicator}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#E5E0D8] bg-white hover:border-[#0F2537] rounded cursor-pointer whitespace-nowrap shrink-0"
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>{user ? 'Save Indicator' : 'Sign in to Save'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={yearObservations.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0F2537] hover:bg-[#1E3A52] rounded disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {bookmarkNote && <p className="text-xs text-[#0F766E]">{bookmarkNote}</p>}

      {/* Functional Filter Controls */}
      <div className="bg-white border border-[#E5E0D8] rounded-md p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="ind-select" className="block text-xs font-semibold text-[#0F2537] mb-1.5">
            Health Indicator
          </label>
          <select
            id="ind-select"
            value={selectedIndicatorId}
            onChange={(e) => {
              setSelectedIndicatorId(e.target.value);
              setSelectedYear('latest');
              setSearchParams({ indicator: e.target.value, region: selectedRegion });
            }}
            className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded bg-[#FBF9F5]"
          >
            {indicators.map((ind) => (
              <option key={ind.id} value={ind.id}>
                {ind.domain}: {ind.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="reg-select" className="block text-xs font-semibold text-[#0F2537] mb-1.5">
            Geographic Region
          </label>
          <select
            id="reg-select"
            value={selectedRegion}
            onChange={(e) => {
              setSelectedRegion(e.target.value);
              setSearchParams({ indicator: selectedIndicatorId, region: e.target.value });
            }}
            className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded bg-[#FBF9F5]"
          >
            <option value="ALL">All Six World Regions</option>
            {regions.map((r) => (
              <option key={r.code} value={r.code}>
                {r.name} ({r.code})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="yr-select" className="block text-xs font-semibold text-[#0F2537] mb-1.5">
            Reporting Year
          </label>
          <select
            id="yr-select"
            value={selectedYear === 'latest' ? String(effectiveYear) : String(selectedYear)}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded bg-[#FBF9F5]"
          >
            {availableYears.map((yr) => (
              <option key={yr} value={yr}>
                {yr} {yr === availableYears[0] ? '(Latest Available)' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="p-4 border border-[#B91C1C]/30 bg-red-50 text-sm text-[#B91C1C] rounded">
          {error}
        </div>
      )}

      {/* Interactive World Choropleth Map */}
      <WorldHealthMap
        indicator={activeIndicator}
        observations={mapPoints}
        onSelectCountry={(code) => navigate(`/countries/${code}`)}
      />

      {/* Analytical Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#E5E0D8] rounded-md p-5">
          <div className="mb-4">
            <h2 className="font-serif text-lg font-semibold text-[#0F2537]">
              Cross-Country Comparison ({effectiveYear})
            </h2>
            <p className="text-xs text-[#64748B]">
              {numericRanked.length} countries with reported/estimated values · Unit: {activeIndicator?.unit}
            </p>
          </div>

          {loading ? (
            <div className="h-72 bg-[#FBF9F5] animate-pulse rounded" />
          ) : numericRanked.length === 0 ? (
            <div className="h-72 flex items-center justify-center text-sm text-[#64748B] bg-[#FBF9F5] rounded">
              No numeric observations available for this filter selection.
            </div>
          ) : (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={numericRanked.slice(0, 14)} margin={{ top: 8, right: 16, left: 0, bottom: 32 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D8" />
                  <XAxis
                    dataKey="countryCode"
                    tick={{ fontSize: 11, fill: '#475569' }}
                    interval={0}
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                  <Tooltip
                    formatter={(val: unknown) => [`${val} ${activeIndicator?.unit || ''}`, activeIndicator?.name || 'Value']}
                    labelFormatter={(label) => {
                      const found = numericRanked.find((n) => n.countryCode === label);
                      return found?.countryName || String(label);
                    }}
                  />
                  <Bar
                    dataKey="value"
                    fill={activeIndicator?.higherIsBetter === false ? '#B45309' : '#1E40AF'}
                    radius={[3, 3, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {unavailableCountries.length > 0 && (
            <p className="mt-3 text-xs text-[#64748B]">
              <strong>Explicitly unavailable / non-applicable ({unavailableCountries.length}):</strong>{' '}
              {unavailableCountries.map((u) => u.countryName).join(', ')}
            </p>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E5E0D8] rounded-md p-5">
          <div className="mb-4">
            <h2 className="font-serif text-lg font-semibold text-[#0F2537]">
              Multi-Year Historical Trajectory
            </h2>
            <p className="text-xs text-[#64748B]">
              {availableYears.length > 1
                ? `Longitudinal observations across ${[...availableYears].sort((a, b) => a - b).join(' – ')}`
                : 'Single-period snapshot currently stored for this indicator'}
            </p>
          </div>

          {availableYears.length <= 1 ? (
            <div className="h-72 flex flex-col items-center justify-center text-center px-6 bg-[#FBF9F5] rounded text-xs text-[#64748B]">
              <Info className="w-5 h-5 text-[#1E40AF] mb-2" />
              <p>
                This indicator currently holds {effectiveYear} baseline values. Administrators can run a live World Bank or WHO GHO sync in the CMS to ingest additional historical years where published.
              </p>
            </div>
          ) : (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendChart.data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D8" />
                  <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#475569' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#475569' }} domain={['auto', 'auto']} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  {trendChart.countryCodes.map((code, idx) => (
                    <Line
                      key={code}
                      type="monotone"
                      dataKey={code}
                      name={trendChart.countryNames.get(code) || code}
                      stroke={LINE_COLORS[idx % LINE_COLORS.length]}
                      strokeWidth={2}
                      dot={{ r: 3 }}
                      connectNulls={false}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Indicator Metadata & Methodological Context */}
      {activeIndicator && (
        <section className="bg-white border border-[#E5E0D8] rounded-md p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[#E5E0D8]">
            <h2 className="font-serif text-xl font-semibold text-[#0F2537]">
              Indicator Definition & Methodological Context
            </h2>
            <ProvenanceLabel
              source={activeIndicator.sourceName || activeIndicator.sourceId}
              period={activeIndicator.latestGlobalPeriod}
              provenance={activeIndicator.provenance}
              extra={`Code: ${activeIndicator.code}`}
            />
          </div>

          <dl className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-5 text-sm">
            <div>
              <dt className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">Definition</dt>
              <dd className="mt-1.5 text-[#334155] leading-relaxed">{activeIndicator.definition}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">Estimation Methodology</dt>
              <dd className="mt-1.5 text-[#334155] leading-relaxed">{activeIndicator.methodology}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">Known Limitations</dt>
              <dd className="mt-1.5 text-[#334155] leading-relaxed">{activeIndicator.limitations}</dd>
            </div>
          </dl>
        </section>
      )}
    </div>
  );
};
