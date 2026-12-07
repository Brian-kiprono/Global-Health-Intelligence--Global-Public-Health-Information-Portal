import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { ghiApi } from '../services/api.ts';
import type { Country, Indicator, IndicatorObservation } from '../../shared/types.ts';

export const ComparePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCodes = (searchParams.get('codes') || 'JPN,USA,BRA,IND,NGA')
    .split(',')
    .map((c) => c.trim().toUpperCase())
    .filter(Boolean)
    .slice(0, 6);

  const [allCountries, setAllCountries] = useState<Country[]>([]);
  const [selectedCodes, setSelectedCodes] = useState<string[]>(initialCodes);
  const [comparedCountries, setComparedCountries] = useState<Country[]>([]);
  const [indicators, setIndicators] = useState<Indicator[]>([]);
  const [observations, setObservations] = useState<IndicatorObservation[]>([]);
  const [activeIndicatorId, setActiveIndicatorId] = useState('life-expectancy');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ghiApi.getCountries({ limit: 100 }).then((res) => setAllCountries(res.countries));
  }, []);

  useEffect(() => {
    if (selectedCodes.length === 0) {
      setComparedCountries([]);
      setObservations([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    ghiApi
      .compareCountries(selectedCodes)
      .then((res) => {
        setComparedCountries(res.countries);
        setIndicators(res.indicators);
        setObservations(res.observations);
      })
      .finally(() => setLoading(false));
  }, [selectedCodes]);

  function toggleCountry(code: string) {
    setSelectedCodes((prev) => {
      const next = prev.includes(code)
        ? prev.filter((c) => c !== code)
        : prev.length < 6
          ? [...prev, code]
          : prev;
      setSearchParams({ codes: next.join(',') });
      return next;
    });
  }

  const activeIndicator = indicators.find((i) => i.id === activeIndicatorId);

  const chartData = useMemo(() => {
    return comparedCountries.map((c) => {
      const matches = observations
        .filter((o) => o.countryCode === c.code && o.indicatorId === activeIndicatorId && o.value !== null)
        .sort((a, b) => b.year - a.year);
      const latest = matches[0];
      return {
        code: c.code,
        name: c.name,
        value: latest ? latest.value : null,
        period: latest ? latest.reportingPeriod : 'Unavailable',
      };
    });
  }, [comparedCountries, observations, activeIndicatorId]);

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="border-b border-[#E5E0D8] pb-6">
        <p className="text-xs font-medium text-[#0F766E]">Cross-National Comparative Matrix</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0F2537] mt-1">
          Compare Country Health Systems
        </h1>
        <p className="text-sm text-[#475569] mt-2 max-w-3xl">
          Select up to 6 countries to compare compatible indicators side by side. Reporting periods are shown explicitly per observation so differing measurement years are never conflated.
        </p>
      </div>

      {/* Country Multi-Selector */}
      <div className="bg-white border border-[#E5E0D8] rounded-md p-5">
        <p className="text-xs font-semibold text-[#0F2537] mb-3">
          Selected Countries ({selectedCodes.length}/6)
        </p>
        <div className="flex flex-wrap gap-1.5">
          {allCountries.map((c) => {
            const active = selectedCodes.includes(c.code);
            return (
              <button
                key={c.code}
                type="button"
                onClick={() => toggleCountry(c.code)}
                className={`px-2.5 py-1 text-xs rounded border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#0F2537] text-white border-[#0F2537]'
                    : 'bg-[#FBF9F5] text-[#334155] border-[#E5E0D8] hover:border-[#0F2537]'
                }`}
              >
                {c.name} ({c.code})
              </button>
            );
          })}
        </div>
      </div>

      {/* Comparison Bar Chart */}
      <div className="bg-white border border-[#E5E0D8] rounded-md p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#0F2537]">
              {activeIndicator?.name || 'Indicator Comparison'}
            </h2>
            <p className="text-xs text-[#64748B]">
              Unit: {activeIndicator?.unit} · Source: {activeIndicator?.sourceName || activeIndicator?.sourceId}
            </p>
          </div>
          <select
            aria-label="Choose indicator to chart"
            value={activeIndicatorId}
            onChange={(e) => setActiveIndicatorId(e.target.value)}
            className="px-3 py-2 text-sm border border-[#E5E0D8] rounded bg-[#FBF9F5]"
          >
            {indicators.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="h-64 bg-[#FBF9F5] animate-pulse rounded" />
        ) : (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.filter((d) => d.value !== null)} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D8" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#334155' }} />
                <YAxis tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip formatter={(v: unknown) => [`${v} ${activeIndicator?.unit || ''}`, activeIndicator?.name]} />
                <Bar dataKey="value" fill="#1E40AF" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Full Side-by-Side Comparison Matrix */}
      <div className="bg-white border border-[#E5E0D8] rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-[#FBF9F5] border-b border-[#E5E0D8] text-xs text-[#64748B]">
              <tr>
                <th className="py-3 px-4 font-semibold">Indicator & Unit</th>
                {comparedCountries.map((c) => (
                  <th key={c.code} className="py-3 px-4 font-semibold text-right">
                    {c.name} ({c.code})
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E0D8]">
              {indicators.map((ind) => (
                <tr key={ind.id} className="hover:bg-[#FBF9F5]">
                  <td className="py-3 px-4">
                    <div className="font-medium text-[#0F2537]">{ind.name}</div>
                    <div className="text-xs text-[#64748B]">{ind.unit}</div>
                  </td>
                  {comparedCountries.map((c) => {
                    const latest = observations
                      .filter((o) => o.countryCode === c.code && o.indicatorId === ind.id)
                      .sort((a, b) => b.year - a.year)[0];
                    const hasVal = latest && latest.value !== null && latest.valueStatus !== 'unavailable';
                    return (
                      <td key={c.code} className="py-3 px-4 text-right">
                        <div className="font-mono tabular-nums font-semibold text-[#0F2537]">
                          {hasVal ? latest.value : 'Unavailable'}
                        </div>
                        <div className="text-[11px] text-[#64748B]">
                          {latest ? latest.reportingPeriod : '—'}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
