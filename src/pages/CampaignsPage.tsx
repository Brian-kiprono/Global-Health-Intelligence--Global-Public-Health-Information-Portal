import React, { useEffect, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import { ghiApi } from '../services/api.ts';
import type { Campaign } from '../../shared/types.ts';

const PHASES = [
  { key: 'all', label: 'All Phases' },
  { key: 'active', label: 'Currently Active' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'historical', label: 'Historical' },
];

export const CampaignsPage: React.FC = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [phase, setPhase] = useState('all');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    ghiApi
      .getCampaigns({ phase, q: query })
      .then((res) => setCampaigns(res.campaigns))
      .finally(() => setLoading(false));
  }, [phase, query]);

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="border-b border-[#E5E0D8] pb-6">
        <p className="text-xs font-medium text-[#0F766E]">International Public Health Mobilization</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0F2537] mt-1">
          Global Health Campaigns Directory
        </h1>
        <p className="text-sm text-[#475569] mt-2 max-w-3xl">
          Verified international awareness and prevention initiatives, clearly categorized as active, upcoming, or historical according to official start and end dates.
        </p>
      </div>

      <div className="bg-white border border-[#E5E0D8] rounded-md p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {PHASES.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => setPhase(p.key)}
              className={`px-3 py-1.5 text-xs font-medium rounded cursor-pointer whitespace-nowrap shrink-0 ${
                phase === p.key ? 'bg-[#0F2537] text-white' : 'bg-[#FBF9F5] text-[#334155] hover:bg-[#F3EFE8]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-2.5" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search campaigns..."
            aria-label="Search health campaigns"
            className="w-full pl-9 pr-3 py-1.5 text-sm border border-[#E5E0D8] rounded bg-[#FBF9F5]"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((n) => (
            <div key={n} className="h-56 bg-white border border-[#E5E0D8] rounded-md animate-pulse" />
          ))}
        </div>
      ) : campaigns.length === 0 ? (
        <div className="p-8 bg-white border border-[#E5E0D8] rounded-md text-center text-sm text-[#64748B]">
          No campaigns match the selected phase or search query.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {campaigns.map((camp) => (
            <article key={camp.id} className="bg-white border border-[#E5E0D8] rounded-md overflow-hidden flex flex-col">
              {camp.imageUrl && (
                <div className="h-48 bg-[#F3EFE8] overflow-hidden border-b border-[#E5E0D8]">
                  <img
                    src={camp.imageUrl}
                    alt={camp.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-[#0F766E]">
                    {camp.phase.toUpperCase()} · {camp.category} · {camp.startDate}
                    {camp.endDate && camp.endDate !== camp.startDate ? ` to ${camp.endDate}` : ''}
                  </p>
                  <h2 className="font-serif text-xl font-semibold text-[#0F2537] mt-1.5">
                    {camp.title}
                  </h2>
                  <p className="text-xs text-[#64748B] mt-1">
                    Organizing Institution: {camp.organizingInstitution} · Coverage: {camp.geographicCoverage}
                  </p>
                  <p className="text-sm text-[#334155] mt-3 leading-relaxed">{camp.description}</p>
                  <p className="text-xs text-[#64748B] mt-2">
                    <strong>Target audience:</strong> {camp.targetAudience}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#E5E0D8]">
                  <a
                    href={camp.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E40AF] hover:underline"
                  >
                    <span>Official Campaign Reference</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
