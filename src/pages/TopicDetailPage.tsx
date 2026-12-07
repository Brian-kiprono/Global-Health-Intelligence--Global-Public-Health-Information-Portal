import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, ExternalLink, AlertTriangle } from 'lucide-react';
import { ghiApi } from '../services/api.ts';
import { useAuth } from '../context/AuthContext.tsx';
import type { DiseaseTopic } from '../../shared/types.ts';

export const TopicDetailPage: React.FC = () => {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [topic, setTopic] = useState<DiseaseTopic | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    ghiApi
      .getTopicDetail(slug)
      .then((res) => setTopic(res.topic))
      .catch((err) => setError(err instanceof Error ? err.message : 'Topic not found'))
      .finally(() => setLoading(false));
  }, [slug]);

  async function handleBookmark() {
    if (!token || !topic) {
      navigate('/auth');
      return;
    }
    try {
      await ghiApi.addBookmark(token, {
        itemType: 'topic',
        itemKey: topic.slug,
        label: topic.name,
      });
      setSavedMsg('Topic saved to your portal workspace.');
    } catch {
      setSavedMsg('Unable to save topic.');
    }
  }

  if (loading) {
    return (
      <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-12">
        <div className="h-48 bg-white border border-[#E5E0D8] rounded animate-pulse" />
      </div>
    );
  }

  if (error || !topic) {
    return (
      <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-12">
        <p className="text-sm text-[#B91C1C] mb-4">{error || 'Health topic not found.'}</p>
        <Link to="/topics" className="text-sm text-[#1E40AF] hover:underline">
          ← Back to Health Topics
        </Link>
      </div>
    );
  }

  const sections = [
    { title: 'Overview', body: topic.overview },
    { title: 'Public Health Significance', body: topic.publicHealthSignificance },
    { title: 'Causes & Transmission', body: topic.causesAndTransmission },
    { title: 'Symptoms & Warning Signs', body: topic.symptomsAndWarningSigns },
    { title: 'Prevention & Population Guidance', body: topic.preventionGuidance },
    { title: 'Global Burden Context', body: topic.globalBurdenContext },
    { title: 'Geographic Distribution', body: topic.geographicDistribution },
  ];

  return (
    <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <Link to="/topics" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0F2537]">
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>All Diseases & Health Topics</span>
      </Link>

      <header className="border-b border-[#E5E0D8] pb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs text-[#64748B]">
            {topic.category.replace(/_/g, ' ')} · Last reviewed {topic.lastReviewedAt} · {topic.reviewedBy}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0F2537] mt-1">
            {topic.name}
          </h1>
          <p className="text-base text-[#475569] mt-3 max-w-2xl leading-relaxed">{topic.summary}</p>
        </div>
        <button
          type="button"
          onClick={handleBookmark}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#E5E0D8] bg-white hover:border-[#0F2537] rounded cursor-pointer shrink-0"
        >
          <Bookmark className="w-3.5 h-3.5" />
          <span>{user ? 'Save Topic' : 'Sign in to Save'}</span>
        </button>
      </header>
      {savedMsg && <p className="text-xs text-[#0F766E]">{savedMsg}</p>}

      <div className="p-4 rounded-md border border-[#B45309]/30 bg-amber-50/60 flex items-start gap-3 text-xs text-[#78350F]">
        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#B45309]" />
        <p className="leading-relaxed">{topic.emergencyNote}</p>
      </div>

      <div className="bg-white border border-[#E5E0D8] rounded-md divide-y divide-[#E5E0D8]">
        {sections.map((sec) => (
          <section key={sec.title} className="p-6">
            <h2 className="font-serif text-xl font-semibold text-[#0F2537] mb-2">{sec.title}</h2>
            <p className="text-sm text-[#334155] leading-relaxed max-w-prose">{sec.body}</p>
          </section>
        ))}

        <section className="p-6 bg-[#FBF9F5]">
          <h2 className="font-serif text-lg font-semibold text-[#0F2537] mb-3">
            Authoritative References
          </h2>
          <ul className="space-y-2 text-sm">
            {topic.references.map((ref, idx) => (
              <li key={idx}>
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#1E40AF] hover:underline"
                >
                  <span>
                    {ref.title} ({ref.publisher})
                  </span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};
