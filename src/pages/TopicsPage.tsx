import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { ghiApi } from '../services/api.ts';
import type { DiseaseTopic } from '../../shared/types.ts';

const CATEGORIES = [
  { key: 'all', label: 'All Topics' },
  { key: 'infectious', label: 'Infectious Diseases' },
  { key: 'noncommunicable', label: 'Noncommunicable Diseases' },
  { key: 'public_health_topic', label: 'Public Health Topics' },
];

export const TopicsPage: React.FC = () => {
  const [topics, setTopics] = useState<DiseaseTopic[]>([]);
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    ghiApi
      .getTopics({ category, q: query })
      .then((res) => setTopics(res.topics))
      .finally(() => setLoading(false));
  }, [category, query]);

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="border-b border-[#E5E0D8] pb-6">
        <p className="text-xs font-medium text-[#0F766E]">Reference Health Encyclopedia</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0F2537] mt-1">
          Diseases & Public Health Topics
        </h1>
        <p className="text-sm text-[#475569] mt-2 max-w-3xl">
          Evidence-based public health summaries covering epidemiology, transmission, warning signs, prevention, and authoritative references. Educational only — not personalized clinical advice.
        </p>
      </div>

      <div className="bg-white border border-[#E5E0D8] rounded-md p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter topics by category">
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setCategory(c.key)}
              className={`px-3 py-1.5 text-xs font-medium rounded cursor-pointer whitespace-nowrap shrink-0 ${
                category === c.key ? 'bg-[#0F2537] text-white' : 'bg-[#FBF9F5] text-[#334155] hover:bg-[#F3EFE8]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-2.5" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter topics..."
            aria-label="Filter diseases and health topics"
            className="w-full pl-9 pr-3 py-1.5 text-sm border border-[#E5E0D8] rounded bg-[#FBF9F5]"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-40 bg-white border border-[#E5E0D8] rounded-md animate-pulse" />
          ))}
        </div>
      ) : topics.length === 0 ? (
        <div className="p-8 bg-white border border-[#E5E0D8] rounded-md text-center text-sm text-[#64748B]">
          No topics match your current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {topics.map((topic) => (
            <Link
              key={topic.id}
              to={`/topics/${topic.slug}`}
              className="bg-white border border-[#E5E0D8] hover:border-[#1E40AF] rounded-md p-6 transition-colors flex flex-col justify-between"
            >
              <div>
                <p className="text-xs text-[#64748B]">
                  {topic.category.replace(/_/g, ' ')} · Reviewed {topic.lastReviewedAt}
                </p>
                <h2 className="font-serif text-xl font-semibold text-[#0F2537] mt-1">{topic.name}</h2>
                <p className="text-sm text-[#475569] mt-2 leading-relaxed">{topic.summary}</p>
              </div>
              <span className="mt-4 text-xs font-semibold text-[#1E40AF]">
                Read full reference brief →
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
