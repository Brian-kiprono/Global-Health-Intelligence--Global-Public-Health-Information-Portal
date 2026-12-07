import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { ghiApi } from '../services/api.ts';

const TYPES = [
  { key: 'all', label: 'All Records' },
  { key: 'country', label: 'Countries' },
  { key: 'indicator', label: 'Indicators' },
  { key: 'topic', label: 'Health Topics' },
  { key: 'publication', label: 'Publications' },
  { key: 'campaign', label: 'Campaigns' },
  { key: 'news', label: 'News' },
  { key: 'resource', label: 'Education' },
];

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [typeFilter, setTypeFilter] = useState(searchParams.get('type') || 'all');
  const [results, setResults] = useState<
    Array<{ type: string; id: string; title: string; subtitle: string; url: string; meta: string }>
  >([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      setSearched(false);
      return;
    }
    setLoading(true);
    ghiApi
      .globalSearch(query, typeFilter)
      .then((res) => {
        setResults(res.results);
        setSearched(true);
      })
      .finally(() => setLoading(false));
  }, [typeFilter]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSearchParams({ q: query, type: typeFilter });
    if (query.trim().length < 2) return;
    setLoading(true);
    ghiApi
      .globalSearch(query, typeFilter)
      .then((res) => {
        setResults(res.results);
        setSearched(true);
      })
      .finally(() => setLoading(false));
  }

  return (
    <div className="max-w-[1060px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="border-b border-[#E5E0D8] pb-6">
        <p className="text-xs font-medium text-[#0F766E]">Unified Discovery Index</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0F2537] mt-1">
          Global Portal Search
        </h1>
        <p className="text-sm text-[#475569] mt-2">
          Query across countries, health indicators, diseases, publications, campaigns, news, and educational explainers.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-[#E5E0D8] rounded-md p-5 space-y-4">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-2.5" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search e.g. malaria, Kenya, life expectancy, dengue, immunization..."
              aria-label="Search entire portal"
              className="w-full pl-9 pr-3 py-2 text-sm border border-[#E5E0D8] rounded bg-[#FBF9F5]"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2 text-xs font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] rounded cursor-pointer whitespace-nowrap shrink-0"
          >
            Search
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {TYPES.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTypeFilter(t.key)}
              className={`px-3 py-1 text-xs font-medium rounded cursor-pointer whitespace-nowrap shrink-0 ${
                typeFilter === t.key ? 'bg-[#0F2537] text-white' : 'bg-[#FBF9F5] text-[#334155] hover:bg-[#F3EFE8]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </form>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-20 bg-white border border-[#E5E0D8] rounded animate-pulse" />
          ))}
        </div>
      ) : searched && results.length === 0 ? (
        <div className="p-8 bg-white border border-[#E5E0D8] rounded-md text-center text-sm text-[#64748B]">
          No published records matched "{query}". Try a broader term or switch to "All Records".
        </div>
      ) : results.length > 0 ? (
        <div className="bg-white border border-[#E5E0D8] rounded-md divide-y divide-[#E5E0D8]">
          {results.map((r) => (
            <Link
              key={`${r.type}-${r.id}`}
              to={r.url}
              className="block p-4 hover:bg-[#FBF9F5] transition-colors"
            >
              <p className="text-xs text-[#64748B]">
                <span className="font-semibold text-[#0F766E]">{r.type}</span> · {r.meta}
              </p>
              <h2 className="font-serif text-lg font-semibold text-[#0F2537] mt-0.5">{r.title}</h2>
              <p className="text-xs text-[#475569] mt-1 line-clamp-2">{r.subtitle}</p>
            </Link>
          ))}
        </div>
      ) : (
        <div className="p-6 bg-white border border-[#E5E0D8] rounded-md text-xs text-[#64748B]">
          Suggested queries:{' '}
          {['life expectancy', 'malaria', 'Nigeria', 'tuberculosis', 'immunization'].map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => {
                setQuery(term);
                setSearchParams({ q: term, type: typeFilter });
                setLoading(true);
                ghiApi
                  .globalSearch(term, typeFilter)
                  .then((res) => {
                    setResults(res.results);
                    setSearched(true);
                  })
                  .finally(() => setLoading(false));
              }}
              className="mr-3 text-[#1E40AF] hover:underline cursor-pointer"
            >
              {term}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
