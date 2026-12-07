import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, ArrowUpDown } from 'lucide-react';
import { ghiApi } from '../services/api.ts';
import type { Country, Region } from '../../shared/types.ts';

type EnrichedCountry = Country & {
  latestLifeExpectancy: number | null;
  latestLifeExpectancyYear: number | null;
  latestUhcIndex: number | null;
  latestDtp3: number | null;
};

export const CountriesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [regions, setRegions] = useState<Region[]>([]);
  const [countries, setCountries] = useState<EnrichedCountry[]>([]);
  const [total, setTotal] = useState(0);
  const [regionFilter, setRegionFilter] = useState(searchParams.get('region') || 'ALL');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'name' | 'population' | 'region'>('name');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const limit = 12;

  useEffect(() => {
    ghiApi.getRegions().then((res) => setRegions(res.regions)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    ghiApi
      .getCountries({ region: regionFilter, q: query, sort, page, limit })
      .then((res) => {
        setCountries(res.countries);
        setTotal(res.total);
      })
      .finally(() => setLoading(false));
  }, [regionFilter, query, sort, page]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E0D8] pb-6">
        <div>
          <p className="text-xs font-medium text-[#0F766E]">National Intelligence Directory</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0F2537] mt-1">
            Country Health Profiles
          </h1>
          <p className="text-sm text-[#475569] mt-2 max-w-2xl">
            Browse structured health system summaries, demographic baselines, immunization coverage, and verified indicators by country or region.
          </p>
        </div>

        <Link
          to="/compare"
          className="px-4 py-2 text-xs font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] rounded whitespace-nowrap shrink-0"
        >
          Compare Multiple Countries
        </Link>
      </div>

      {/* Filters Bar */}
      <div className="bg-white border border-[#E5E0D8] rounded-md p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by region">
          <button
            type="button"
            onClick={() => {
              setRegionFilter('ALL');
              setPage(1);
              setSearchParams({});
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded cursor-pointer whitespace-nowrap shrink-0 ${
              regionFilter === 'ALL' ? 'bg-[#0F2537] text-white' : 'bg-[#FBF9F5] text-[#334155] hover:bg-[#F3EFE8]'
            }`}
          >
            All Regions
          </button>
          {regions.map((r) => (
            <button
              key={r.code}
              type="button"
              onClick={() => {
                setRegionFilter(r.code);
                setPage(1);
                setSearchParams({ region: r.code });
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded cursor-pointer whitespace-nowrap shrink-0 ${
                regionFilter === r.code
                  ? 'bg-[#0F2537] text-white'
                  : 'bg-[#FBF9F5] text-[#334155] hover:bg-[#F3EFE8]'
              }`}
            >
              {r.name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-2.5" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search country or ISO code..."
              aria-label="Search country or ISO code"
              className="w-full pl-9 pr-3 py-1.5 text-sm border border-[#E5E0D8] rounded bg-[#FBF9F5]"
            />
          </div>

          <div className="inline-flex items-center gap-1.5">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#64748B]" />
            <select
              aria-label="Sort countries"
              value={sort}
              onChange={(e) => setSort(e.target.value as 'name' | 'population' | 'region')}
              className="px-2.5 py-1.5 text-xs border border-[#E5E0D8] rounded bg-[#FBF9F5]"
            >
              <option value="name">Sort: Name (A–Z)</option>
              <option value="population">Sort: Population</option>
              <option value="region">Sort: Region</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-48 bg-white border border-[#E5E0D8] rounded-md animate-pulse" />
          ))}
        </div>
      ) : countries.length === 0 ? (
        <div className="p-10 bg-white border border-[#E5E0D8] rounded-md text-center text-sm text-[#64748B]">
          No country profiles match your current search or region filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {countries.map((c) => (
            <Link
              key={c.code}
              to={`/countries/${c.code}`}
              className="bg-white border border-[#E5E0D8] hover:border-[#1E40AF] rounded-md p-5 transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-serif text-xl font-semibold text-[#0F2537]">{c.name}</h2>
                  <span className="font-mono text-xs text-[#64748B]">{c.code}</span>
                </div>
                <p className="text-xs text-[#64748B] mt-1">
                  {c.regionName} · {c.incomeGroup}
                </p>
                <p className="text-xs text-[#475569] mt-3 line-clamp-2 leading-relaxed">
                  {c.healthSystemSummary}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#E5E0D8] grid grid-cols-3 gap-2 text-xs">
                <div>
                  <span className="block text-[#64748B]">Life Exp.</span>
                  <span className="font-mono tabular-nums font-semibold text-[#0F2537]">
                    {c.latestLifeExpectancy !== null ? `${c.latestLifeExpectancy}y` : 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="block text-[#64748B]">UHC Index</span>
                  <span className="font-mono tabular-nums font-semibold text-[#0F2537]">
                    {c.latestUhcIndex !== null ? `${c.latestUhcIndex}/100` : 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="block text-[#64748B]">DTP3 Imm.</span>
                  <span className="font-mono tabular-nums font-semibold text-[#0F2537]">
                    {c.latestDtp3 !== null ? `${c.latestDtp3}%` : 'N/A'}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-[#E5E0D8] pt-4 text-xs text-[#475569]">
          <span>
            Showing page {page} of {totalPages} ({total} countries)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1.5 border border-[#E5E0D8] bg-white rounded disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1.5 border border-[#E5E0D8] bg-white rounded disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
