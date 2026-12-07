import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { ghiApi } from '../services/api.ts';
import type { NewsArticle } from '../../shared/types.ts';

const SOURCE_TYPES = [
  { key: 'all', label: 'All Sources' },
  { key: 'official_announcement', label: 'Official Announcements' },
  { key: 'research_update', label: 'Research Updates' },
  { key: 'editorial_summary', label: 'Editorial Summaries' },
  { key: 'third_party_reporting', label: 'Third-Party Reporting' },
];

const SOURCE_TYPE_NAMES: Record<string, string> = {
  official_announcement: 'Official Institutional Announcement',
  research_update: 'Scientific Research Update',
  editorial_summary: 'GHI Editorial Summary',
  third_party_reporting: 'Third-Party Reporting Digest',
};

export const NewsPage: React.FC = () => {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [sourceType, setSourceType] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    ghiApi
      .getNews({ sourceType })
      .then((res) => setArticles(res.articles))
      .finally(() => setLoading(false));
  }, [sourceType]);

  return (
    <div className="max-w-[1120px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="border-b border-[#E5E0D8] pb-6">
        <p className="text-xs font-medium text-[#0F766E]">Verified Public Health Communications</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0F2537] mt-1">
          News, Surveillance & Policy Updates
        </h1>
        <p className="text-sm text-[#475569] mt-2 max-w-3xl">
          Every update identifies its publisher, verification context, and classification so readers can distinguish official statistical releases from secondary reporting.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {SOURCE_TYPES.map((st) => (
          <button
            key={st.key}
            type="button"
            onClick={() => setSourceType(st.key)}
            className={`px-3 py-1.5 text-xs font-medium rounded border cursor-pointer whitespace-nowrap shrink-0 ${
              sourceType === st.key
                ? 'bg-[#0F2537] text-white border-[#0F2537]'
                : 'bg-white text-[#334155] border-[#E5E0D8] hover:border-[#0F2537]'
            }`}
          >
            {st.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-32 bg-white border border-[#E5E0D8] rounded-md animate-pulse" />
          ))}
        </div>
      ) : articles.length === 0 ? (
        <div className="p-8 bg-white border border-[#E5E0D8] rounded-md text-center text-sm text-[#64748B]">
          No updates found in this category.
        </div>
      ) : (
        <div className="space-y-5">
          {articles.map((art) => (
            <article key={art.id} className="bg-white border border-[#E5E0D8] rounded-md p-6">
              <p className="text-xs text-[#64748B]">
                <span className="font-semibold text-[#0F766E]">
                  {SOURCE_TYPE_NAMES[art.sourceType] || art.sourceType}
                </span>{' '}
                · {art.publisher} · {art.publishedAt} · {art.regionOrCountry}
              </p>
              <h2 className="font-serif text-xl font-semibold text-[#0F2537] mt-1.5">
                {art.headline}
              </h2>
              <p className="text-sm text-[#334155] mt-2.5 leading-relaxed max-w-3xl">
                {art.summary}
              </p>
              <p className="text-xs text-[#64748B] mt-3">
                Verification note: {art.verificationNote}
              </p>
              <div className="mt-3">
                {art.originalUrl.startsWith('/') ? (
                  <Link to={art.originalUrl} className="text-xs font-semibold text-[#1E40AF] hover:underline">
                    Read internal methodology briefing →
                  </Link>
                ) : (
                  <a
                    href={art.originalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E40AF] hover:underline"
                  >
                    <span>Open Original Source</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
