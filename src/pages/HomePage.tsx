import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Globe2, BookOpen, ShieldCheck } from 'lucide-react';
import { ghiApi } from '../services/api.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { t } from '../i18n/translations.ts';
import { ProvenanceLabel } from '../components/ProvenanceLabel.tsx';
import type { Campaign, DiseaseTopic, Indicator, NewsArticle, Publication, Region } from '../../shared/types.ts';

export const HomePage: React.FC = () => {
  const { language } = useAuth();
  const [indicators, setIndicators] = useState<Indicator[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [topics, setTopics] = useState<DiseaseTopic[]>([]);
  const [publications, setPublications] = useState<Publication[]>([]);
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterConsent, setNewsletterConsent] = useState(false);
  const [newsletterMsg, setNewsletterMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      ghiApi.getIndicators(),
      ghiApi.getRegions(),
      ghiApi.getTopics(),
      ghiApi.getPublications(),
      ghiApi.getNews(),
      ghiApi.getCampaigns(),
    ])
      .then(([indRes, regRes, topRes, pubRes, newsRes, campRes]) => {
        if (!active) return;
        setIndicators(indRes.indicators.slice(0, 6));
        setRegions(regRes.regions);
        setTopics(topRes.topics.slice(0, 6));
        setPublications(pubRes.publications.slice(0, 3));
        setNews(newsRes.articles.slice(0, 3));
        setCampaigns(campRes.campaigns.slice(0, 2));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleNewsletterSubmit(e: React.FormEvent) {
    e.preventDefault();
    setNewsletterMsg(null);
    if (!newsletterConsent) {
      setNewsletterMsg({ type: 'err', text: 'Please confirm consent before subscribing.' });
      return;
    }
    try {
      const res = await ghiApi.subscribeNewsletter(newsletterEmail);
      setNewsletterMsg({ type: 'ok', text: res.message });
      setNewsletterEmail('');
      setNewsletterConsent(false);
    } catch (err) {
      setNewsletterMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to record subscription.',
      });
    }
  }

  return (
    <div>
      {/* Section A: Institutional Hero (2-column balanced split) */}
      <section className="bg-white border-b border-[#E5E0D8]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-wide text-[#0F766E] mb-3">
              Independent International Public Health Portal · Source-Attributed Evidence
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[44px] leading-[1.15] font-semibold text-[#0F2537] max-w-2xl">
              {t(language, 'heroHeadline')}
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#475569] leading-relaxed max-w-2xl">
              {t(language, 'heroSubhead')}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] rounded transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t(language, 'ctaDashboard')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/countries"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#0F2537] bg-[#FBF9F5] border border-[#E5E0D8] hover:border-[#0F2537] rounded transition-colors whitespace-nowrap shrink-0"
              >
                <Globe2 className="w-4 h-4 text-[#0F766E]" />
                <span>{t(language, 'ctaCountries')}</span>
              </Link>
              <Link
                to="/research"
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-[#334155] hover:text-[#0F2537] whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-4 h-4" />
                <span>{t(language, 'ctaResearch')}</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="h-full min-h-[260px] rounded-md overflow-hidden border border-[#E5E0D8] bg-[#F3EFE8]">
              <img
                src="/src/assets/images/hero_epidemiology_institute_1796658868041.jpg"
                alt="Public health researchers reviewing epidemiological tables in a daylight atrium"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section B: Global Health at a Glance */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0F2537]">
              Global Health at a Glance
            </h2>
            <p className="text-sm text-[#475569] mt-1">
              Verified baseline global indicators with explicit reporting periods and institutional sources.
            </p>
          </div>
          <Link to="/methodology" className="text-sm font-medium text-[#1E40AF] hover:underline whitespace-nowrap shrink-0">
            View data methodology & limitations →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-36 bg-white border border-[#E5E0D8] rounded-md animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {indicators.map((ind) => (
              <Link
                key={ind.id}
                to={`/dashboard?indicator=${ind.id}`}
                className="bg-white border border-[#E5E0D8] hover:border-[#1E40AF] rounded-md p-5 transition-colors flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs font-medium text-[#0F766E]">{ind.domain}</p>
                  <h3 className="font-serif text-lg font-semibold text-[#0F2537] mt-1">
                    {ind.name}
                  </h3>
                </div>
                <div className="mt-4 pt-3 border-t border-[#E5E0D8]">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono tabular-nums text-2xl font-semibold text-[#0F2537]">
                      {ind.latestGlobalValue !== null ? ind.latestGlobalValue : 'Unavailable'}
                    </span>
                    <span className="text-xs text-[#475569]">{ind.unit}</span>
                  </div>
                  <div className="mt-1.5">
                    <ProvenanceLabel
                      source={ind.sourceName || ind.sourceId}
                      period={ind.latestGlobalPeriod}
                      provenance={ind.provenance}
                    />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Section C: Explore by Geographic Region */}
      <section className="bg-white border-y border-[#E5E0D8]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-12">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0F2537]">
                Explore by Region
              </h2>
              <p className="text-sm text-[#475569] mt-1">
                Inspect national health systems, immunization coverage, and mortality series across six world regions.
              </p>
            </div>
            <Link to="/compare" className="text-sm font-medium text-[#1E40AF] hover:underline whitespace-nowrap shrink-0">
              Open Country Comparison Tool →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {regions.map((reg) => (
              <Link
                key={reg.code}
                to={`/countries?region=${reg.code}`}
                className="p-5 rounded-md border border-[#E5E0D8] bg-[#FBF9F5] hover:bg-white hover:border-[#0F2537] transition-colors"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-lg font-semibold text-[#0F2537]">{reg.name}</h3>
                  <span className="font-mono tabular-nums text-xs text-[#64748B]">
                    {reg.countryCount ?? 0} profiles
                  </span>
                </div>
                <p className="text-xs text-[#475569] mt-2 leading-relaxed">{reg.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Section D & E: Featured Topics & Research Publications */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-serif text-2xl font-semibold text-[#0F2537]">
              Featured Health Topics
            </h2>
            <Link to="/topics" className="text-sm font-medium text-[#1E40AF] hover:underline">
              All topics →
            </Link>
          </div>
          <div className="divide-y divide-[#E5E0D8] bg-white border border-[#E5E0D8] rounded-md">
            {topics.map((topic) => (
              <Link
                key={topic.id}
                to={`/topics/${topic.slug}`}
                className="block p-4 hover:bg-[#FBF9F5] transition-colors"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-serif text-base font-semibold text-[#0F2537]">{topic.name}</h3>
                  <span className="text-xs text-[#64748B] shrink-0">
                    Reviewed {topic.lastReviewedAt}
                  </span>
                </div>
                <p className="text-xs text-[#475569] mt-1 leading-relaxed">{topic.summary}</p>
              </Link>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-serif text-2xl font-semibold text-[#0F2537]">
              Verified Research & Reports
            </h2>
            <Link to="/research" className="text-sm font-medium text-[#1E40AF] hover:underline">
              Research library →
            </Link>
          </div>
          <div className="divide-y divide-[#E5E0D8] bg-white border border-[#E5E0D8] rounded-md">
            {publications.map((pub) => (
              <div key={pub.id} className="p-4">
                <p className="text-xs text-[#64748B]">
                  {pub.institution} · {pub.publicationDate} · {pub.documentType}
                </p>
                <h3 className="font-serif text-base font-semibold text-[#0F2537] mt-1">
                  {pub.title}
                </h3>
                <p className="text-xs text-[#475569] mt-1.5 line-clamp-2 leading-relaxed">
                  {pub.abstract}
                </p>
                <a
                  href={pub.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-2 text-xs font-medium text-[#1E40AF] hover:underline"
                >
                  Open official source record ↗
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section F & G: Latest Updates & Featured Campaigns */}
      <section className="bg-white border-y border-[#E5E0D8]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-2xl font-semibold text-[#0F2537]">
                Latest Surveillance & Policy Updates
              </h2>
              <Link to="/news" className="text-sm font-medium text-[#1E40AF] hover:underline">
                All updates →
              </Link>
            </div>
            <div className="space-y-4">
              {news.map((item) => (
                <article key={item.id} className="p-4 border border-[#E5E0D8] rounded-md bg-[#FBF9F5]">
                  <p className="text-xs text-[#64748B]">
                    {item.publisher} · {item.publishedAt} · {item.sourceType.replace('_', ' ')}
                  </p>
                  <h3 className="font-serif text-base font-semibold text-[#0F2537] mt-1">
                    {item.headline}
                  </h3>
                  <p className="text-xs text-[#475569] mt-1.5 leading-relaxed">{item.summary}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-2xl font-semibold text-[#0F2537]">
                Global Health Campaigns
              </h2>
              <Link to="/campaigns" className="text-sm font-medium text-[#1E40AF] hover:underline">
                Campaign directory →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {campaigns.map((camp) => (
                <div key={camp.id} className="border border-[#E5E0D8] rounded-md overflow-hidden bg-white flex flex-col">
                  {camp.imageUrl && (
                    <div className="h-36 bg-[#F3EFE8] overflow-hidden">
                      <img
                        src={camp.imageUrl}
                        alt={camp.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-medium text-[#0F766E]">
                        {camp.phase.toUpperCase()} · {camp.category}
                      </p>
                      <h3 className="font-serif text-base font-semibold text-[#0F2537] mt-1">
                        {camp.title}
                      </h3>
                      <p className="text-xs text-[#475569] mt-1.5 leading-relaxed line-clamp-3">
                        {camp.description}
                      </p>
                    </div>
                    <p className="text-xs text-[#64748B] mt-3">
                      {camp.startDate} {camp.endDate ? `to ${camp.endDate}` : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section H & I: Educational Literacy & Consent-Based Newsletter */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white border border-[#E5E0D8] rounded-md p-6 flex flex-col sm:flex-row gap-6 items-center">
          <img
            src="/src/assets/images/education_community_workshop_1796658870152.jpg"
            alt="Public health educators examining global epidemiological maps"
            referrerPolicy="no-referrer"
            className="w-full sm:w-48 h-40 object-cover rounded border border-[#E5E0D8] shrink-0"
          />
          <div>
            <p className="text-xs font-medium text-[#0F766E]">Public Health Literacy</p>
            <h2 className="font-serif text-xl font-semibold text-[#0F2537] mt-1">
              Learn How Epidemiological Evidence Works
            </h2>
            <p className="text-sm text-[#475569] mt-2 leading-relaxed">
              Explore accessible explainers on period life expectancy, why missing data never equals zero, immunization benchmarks, and our statistical glossary.
            </p>
            <Link
              to="/education"
              className="inline-flex items-center gap-1.5 mt-3 text-sm font-semibold text-[#1E40AF] hover:underline"
            >
              <span>Browse Health Education Center</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E5E0D8] rounded-md p-6">
          <div className="flex items-center gap-2 text-[#0F2537] mb-1">
            <ShieldCheck className="w-4 h-4 text-[#0F766E]" />
            <h2 className="font-serif text-lg font-semibold">Briefing & Dataset Updates</h2>
          </div>
          <p className="text-xs text-[#475569] leading-relaxed mb-4">
            Receive periodic notifications when major WHO, World Bank, or UNICEF datasets are synchronized. Emails are never shared with third parties.
          </p>
          <form onSubmit={handleNewsletterSubmit} className="space-y-3">
            <div>
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="name@institution.org"
                className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded bg-[#FBF9F5] focus:outline-none focus:border-[#1E40AF]"
              />
            </div>
            <label className="flex items-start gap-2 text-xs text-[#475569] cursor-pointer">
              <input
                type="checkbox"
                checked={newsletterConsent}
                onChange={(e) => setNewsletterConsent(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                I consent to GHI storing my email solely for public health data release digests (see Privacy Policy draft).
              </span>
            </label>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0F2537] hover:bg-[#1E3A52] rounded transition-colors cursor-pointer"
            >
              Subscribe to Digest
            </button>
            {newsletterMsg && (
              <p className={`text-xs ${newsletterMsg.type === 'ok' ? 'text-[#0F766E]' : 'text-[#B91C1C]'}`}>
                {newsletterMsg.text}
              </p>
            )}
          </form>
        </div>
      </section>
    </div>
  );
};
