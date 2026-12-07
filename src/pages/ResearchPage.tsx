import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Copy, Check, Bookmark, ExternalLink } from 'lucide-react';
import { ghiApi } from '../services/api.ts';
import { useAuth } from '../context/AuthContext.tsx';
import type { Publication } from '../../shared/types.ts';

const DOC_TYPES = [
  'all',
  'Statistical Report',
  'Scientific Publication',
  'Research Report',
  'Policy Brief',
];

export const ResearchPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [docType, setDocType] = useState('all');
  const [includeLivePubmed, setIncludeLivePubmed] = useState(false);
  const [publications, setPublications] = useState<Publication[]>([]);
  const [pubmedItems, setPubmedItems] = useState<Publication[]>([]);
  const [pubmedStatus, setPubmedStatus] = useState<{ attempted: boolean; ok: boolean; error?: string }>({
    attempted: false,
    ok: false,
  });
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  function runFetch(qVal: string, typeVal: string, liveVal: boolean) {
    setLoading(true);
    ghiApi
      .getPublications({ q: qVal, type: typeVal, livePubmed: liveVal })
      .then((res) => {
        setPublications(res.publications);
        setPubmedItems(res.pubmedLive.items);
        setPubmedStatus({
          attempted: res.pubmedLive.attempted,
          ok: res.pubmedLive.ok,
          error: res.pubmedLive.error,
        });
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    runFetch(query, docType, includeLivePubmed);
  }, [docType, includeLivePubmed]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    runFetch(query, docType, includeLivePubmed);
  }

  async function handleCopyCitation(pub: Publication) {
    await navigator.clipboard.writeText(pub.citationText);
    setCopiedId(pub.id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  async function handleSavePub(pub: Publication) {
    if (!token) {
      navigate('/auth');
      return;
    }
    try {
      await ghiApi.addBookmark(token, {
        itemType: 'publication',
        itemKey: pub.id,
        label: pub.title,
      });
      setSavedNotice(`Saved "${pub.title.slice(0, 48)}..." to your bookmarks.`);
    } catch {
      setSavedNotice('Unable to save publication.');
    }
  }

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="border-b border-[#E5E0D8] pb-6">
        <p className="text-xs font-medium text-[#0F766E]">Scientific Discovery & Repository</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0F2537] mt-1">
          Research & Publications Library
        </h1>
        <p className="text-sm text-[#475569] mt-2 max-w-3xl">
          Search verified flagship statistical reports and optionally query live peer-reviewed biomedical literature via NCBI PubMed E-Utilities. Official publisher links are preserved without re-hosting copyrighted texts.
        </p>
      </div>

      {/* Search & Live PubMed Toggle */}
      <form
        onSubmit={handleSearchSubmit}
        className="bg-white border border-[#E5E0D8] rounded-md p-5 space-y-4"
      >
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-2.5" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search titles, abstracts, institutions, or biomedical keywords (e.g. malaria vaccine)..."
              aria-label="Search research publications"
              className="w-full pl-9 pr-3 py-2 text-sm border border-[#E5E0D8] rounded bg-[#FBF9F5]"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2 text-xs font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] rounded cursor-pointer whitespace-nowrap shrink-0"
          >
            Search Library
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#E5E0D8]">
          <div className="flex flex-wrap gap-1.5">
            {DOC_TYPES.map((dt) => (
              <button
                key={dt}
                type="button"
                onClick={() => setDocType(dt)}
                className={`px-3 py-1 text-xs font-medium rounded cursor-pointer whitespace-nowrap shrink-0 ${
                  docType === dt ? 'bg-[#0F2537] text-white' : 'bg-[#FBF9F5] text-[#334155] hover:bg-[#F3EFE8]'
                }`}
              >
                {dt === 'all' ? 'All Document Types' : dt}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0F2537] cursor-pointer">
            <input
              type="checkbox"
              checked={includeLivePubmed}
              onChange={(e) => setIncludeLivePubmed(e.target.checked)}
            />
            <span>Query Live NCBI PubMed API (requires search term)</span>
          </label>
        </div>
      </form>

      {savedNotice && <p className="text-xs text-[#0F766E]">{savedNotice}</p>}

      {/* Curated Library Results */}
      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-semibold text-[#0F2537]">
          Curated Institutional Reports & Landmark Papers
        </h2>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-36 bg-white border border-[#E5E0D8] rounded-md animate-pulse" />
            ))}
          </div>
        ) : publications.length === 0 ? (
          <div className="p-6 bg-white border border-[#E5E0D8] rounded-md text-sm text-[#64748B]">
            No curated library records match "{query}". Try clearing filters or enabling Live NCBI PubMed search above.
          </div>
        ) : (
          <div className="space-y-4">
            {publications.map((pub) => (
              <article key={pub.id} className="bg-white border border-[#E5E0D8] rounded-md p-6">
                <p className="text-xs text-[#64748B]">
                  {pub.documentType} · {pub.institution} · {pub.publicationDate} · {pub.geographicRelevance}
                  {pub.doi ? ` · DOI: ${pub.doi}` : ''}
                  {pub.pmid ? ` · PMID: ${pub.pmid}` : ''}
                </p>
                <h3 className="font-serif text-xl font-semibold text-[#0F2537] mt-1.5">
                  {pub.title}
                </h3>
                <p className="text-xs text-[#475569] mt-1">
                  Authors: {pub.authors.join(', ')}
                </p>
                <p className="text-sm text-[#334155] mt-3 leading-relaxed max-w-4xl">
                  {pub.abstract}
                </p>

                <div className="mt-4 pt-3 border-t border-[#E5E0D8] flex flex-wrap items-center gap-4 text-xs">
                  <a
                    href={pub.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#1E40AF] hover:underline"
                  >
                    <span>Open Source Record</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <button
                    type="button"
                    onClick={() => handleCopyCitation(pub)}
                    className="inline-flex items-center gap-1.5 text-[#334155] hover:text-[#0F2537] cursor-pointer"
                  >
                    {copiedId === pub.id ? <Check className="w-3.5 h-3.5 text-[#0F766E]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === pub.id ? 'Citation copied' : 'Copy Citation'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSavePub(pub)}
                    className="inline-flex items-center gap-1.5 text-[#334155] hover:text-[#0F2537] cursor-pointer"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>{user ? 'Bookmark' : 'Sign in to Bookmark'}</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Live PubMed Results Section */}
      {includeLivePubmed && (
        <section className="space-y-4 pt-4 border-t border-[#E5E0D8]">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-serif text-2xl font-semibold text-[#0F2537]">
              Live NCBI PubMed Discovery Results
            </h2>
            <span className="text-xs text-[#64748B]">
              Source: NCBI E-Utilities API (live_api)
            </span>
          </div>

          {query.trim().length < 2 ? (
            <p className="text-sm text-[#64748B]">Enter at least 2 characters in the search bar to query PubMed.</p>
          ) : pubmedStatus.attempted && !pubmedStatus.ok ? (
            <div className="p-4 bg-white border border-[#E5E0D8] rounded text-sm text-[#B45309]">
              Live PubMed API is currently unreachable in this environment ({pubmedStatus.error || 'network restricted'}). Curated local publications remain available above.
            </div>
          ) : pubmedItems.length === 0 ? (
            <p className="text-sm text-[#64748B]">No recent public-health indexed PubMed records returned for "{query}".</p>
          ) : (
            <div className="space-y-3">
              {pubmedItems.map((item) => (
                <article key={item.id} className="bg-white border border-[#E5E0D8] rounded-md p-5">
                  <p className="text-xs text-[#0F766E]">
                    Live PubMed Record · {item.institution} · {item.publicationDate} · PMID {item.pmid}
                  </p>
                  <h3 className="font-serif text-lg font-semibold text-[#0F2537] mt-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#475569] mt-1">{item.authors.join(', ')}</p>
                  <div className="mt-3 flex items-center gap-4 text-xs">
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#1E40AF] hover:underline"
                    >
                      <span>View on PubMed</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopyCitation(item)}
                      className="inline-flex items-center gap-1 text-[#334155] hover:text-[#0F2537] cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copiedId === item.id ? 'Copied' : 'Copy Citation'}</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
