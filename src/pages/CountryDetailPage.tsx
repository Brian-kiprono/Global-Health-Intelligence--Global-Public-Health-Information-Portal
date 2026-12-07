import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Bookmark, ExternalLink, ArrowLeft } from 'lucide-react';
import { ghiApi } from '../services/api.ts';
import { useAuth } from '../context/AuthContext.tsx';
import type { Country, IndicatorObservation } from '../../shared/types.ts';

type CountryObs = IndicatorObservation & {
  indicatorName: string;
  domain: string;
  unit: string;
  methodology: string;
  limitations: string;
};

export const CountryDetailPage: React.FC = () => {
  const { code = '' } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [country, setCountry] = useState<Country | null>(null);
  const [observations, setObservations] = useState<CountryObs[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    ghiApi
      .getCountryDetail(code)
      .then((res) => {
        setCountry(res.country);
        setObservations(res.observations);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Country not found'))
      .finally(() => setLoading(false));
  }, [code]);

  const lifeExpSeries = useMemo(
    () =>
      observations
        .filter((o) => o.indicatorId === 'life-expectancy' && o.value !== null)
        .sort((a, b) => a.year - b.year)
        .map((o) => ({ year: String(o.year), value: o.value })),
    [observations]
  );

  async function handleSaveCountry() {
    if (!token || !country) {
      navigate('/auth');
      return;
    }
    try {
      await ghiApi.addBookmark(token, {
        itemType: 'country',
        itemKey: country.code,
        label: `${country.name} (${country.code})`,
      });
      setSavedNotice('Country added to your saved workspace.');
    } catch {
      setSavedNotice('Failed to save country.');
    }
  }

  if (loading) {
    return (
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-12">
        <div className="h-40 bg-white border border-[#E5E0D8] rounded animate-pulse" />
      </div>
    );
  }

  if (error || !country) {
    return (
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-12">
        <p className="text-sm text-[#B91C1C] mb-4">{error || 'Country profile unavailable.'}</p>
        <Link to="/countries" className="text-sm font-medium text-[#1E40AF] hover:underline">
          ← Return to Country Profiles
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <Link to="/countries" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0F2537]">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>All Country Profiles</span>
        </Link>

        <div className="mt-4 flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E0D8] pb-6">
          <div>
            <p className="text-xs font-medium text-[#0F766E]">
              {country.regionName} ({country.regionCode}) · {country.incomeGroup} · ISO {country.code}
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0F2537] mt-1">
              {country.name}
            </h1>
            <p className="text-xs text-[#64748B] mt-2">
              Capital: {country.capital || 'N/A'} · Population:{' '}
              <span className="font-mono tabular-nums">
                {country.population ? country.population.toLocaleString() : 'Unavailable'}
              </span>{' '}
              ({country.populationYear || '—'}, {country.populationSource || 'UN/World Bank'})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSaveCountry}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#E5E0D8] bg-white hover:border-[#0F2537] rounded cursor-pointer"
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{user ? 'Save Profile' : 'Sign in to Save'}</span>
            </button>
            <Link
              to={`/compare?codes=${country.code},JPN,NGA`}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] rounded"
            >
              Compare Country
            </Link>
          </div>
        </div>
        {savedNotice && <p className="text-xs text-[#0F766E] mt-2">{savedNotice}</p>}
      </div>

      {/* Health System & Challenges */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#E5E0D8] rounded-md p-6 space-y-4">
          <h2 className="font-serif text-xl font-semibold text-[#0F2537]">
            Health System Overview
          </h2>
          <p className="text-sm text-[#334155] leading-relaxed">{country.healthSystemSummary}</p>

          <div>
            <h3 className="text-xs font-semibold text-[#64748B] uppercase tracking-wider mb-2">
              Key Public Health Priorities
            </h3>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#334155]">
              {country.keyChallenges.map((ch, idx) => (
                <li key={idx}>{ch}</li>
              ))}
            </ul>
          </div>

          {country.ministryUrl && (
            <a
              href={country.ministryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E40AF] hover:underline"
            >
              <span>Official National Health Authority Website</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E5E0D8] rounded-md p-6">
          <h2 className="font-serif text-xl font-semibold text-[#0F2537] mb-1">
            Life Expectancy Trajectory
          </h2>
          <p className="text-xs text-[#64748B] mb-4">
            Period life expectancy at birth (years) · World Bank Open Data
          </p>
          {lifeExpSeries.length > 0 ? (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lifeExpSeries} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D8" />
                  <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#475569' }} />
                  <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: '#475569' }} />
                  <Tooltip formatter={(v: unknown) => [`${v} years`, 'Life Expectancy']} />
                  <Line type="monotone" dataKey="value" stroke="#1E40AF" strokeWidth={2.2} dot={{ r: 3.5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-xs text-[#64748B]">Life expectancy historical series unavailable.</p>
          )}
        </div>
      </div>

      {/* Complete Observations Table */}
      <section className="bg-white border border-[#E5E0D8] rounded-md overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E0D8] bg-[#FBF9F5]">
          <h2 className="font-serif text-xl font-semibold text-[#0F2537]">
            Verified Indicator Observations
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Each row displays original reporting year, data provenance, and explicit missing-data handling.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-[#FBF9F5] border-b border-[#E5E0D8] text-xs text-[#64748B]">
              <tr>
                <th className="py-3 px-4 font-semibold">Indicator</th>
                <th className="py-3 px-4 font-semibold">Domain</th>
                <th className="py-3 px-4 font-semibold text-right">Value</th>
                <th className="py-3 px-4 font-semibold">Unit</th>
                <th className="py-3 px-4 font-semibold">Period</th>
                <th className="py-3 px-4 font-semibold">Source & Provenance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E0D8]">
              {observations.map((o) => (
                <tr key={o.id} className="hover:bg-[#FBF9F5]">
                  <td className="py-3 px-4 font-medium text-[#0F2537]">
                    <Link to={`/dashboard?indicator=${o.indicatorId}`} className="hover:text-[#1E40AF] hover:underline">
                      {o.indicatorName}
                    </Link>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#475569]">{o.domain}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#0F2537]">
                    {o.value !== null && o.valueStatus !== 'unavailable' ? o.value : 'Unavailable'}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#64748B]">{o.unit}</td>
                  <td className="py-3 px-4 font-mono tabular-nums text-xs text-[#475569]">{o.reportingPeriod}</td>
                  <td className="py-3 px-4 text-xs text-[#64748B]">
                    {o.sourceName} · {o.provenance === 'live_api' ? 'Live API' : 'Reference Snapshot'} ({o.valueStatus})
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
