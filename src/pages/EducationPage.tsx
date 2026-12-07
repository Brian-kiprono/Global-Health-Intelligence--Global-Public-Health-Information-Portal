import React, { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { ghiApi } from '../services/api.ts';
import type { EducationalResource } from '../../shared/types.ts';

const AUDIENCES = ['all', 'General Public', 'Students & Educators', 'Health Communicators'];

export const EducationPage: React.FC = () => {
  const [resources, setResources] = useState<EducationalResource[]>([]);
  const [audience, setAudience] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    ghiApi
      .getResources({ audience })
      .then((res) => setResources(res.resources))
      .finally(() => setLoading(false));
  }, [audience]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="border-b border-[#E5E0D8] pb-6">
        <p className="text-xs font-medium text-[#0F766E]">Public Health Literacy & Learning Center</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0F2537] mt-1">
          Health Education & Statistical Literacy
        </h1>
        <p className="text-sm text-[#475569] mt-2 max-w-3xl">
          Accessible guides explaining epidemiological concepts, statistical terminology, and global health monitoring benchmarks. Designed for public education rather than clinical diagnosis.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {AUDIENCES.map((aud) => (
          <button
            key={aud}
            type="button"
            onClick={() => setAudience(aud)}
            className={`px-3 py-1.5 text-xs font-medium rounded border cursor-pointer whitespace-nowrap shrink-0 ${
              audience === aud
                ? 'bg-[#0F2537] text-white border-[#0F2537]'
                : 'bg-white text-[#334155] border-[#E5E0D8] hover:border-[#0F2537]'
            }`}
          >
            {aud === 'all' ? 'All Audiences' : aud}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-44 bg-white border border-[#E5E0D8] rounded-md animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {resources.map((res) => (
            <article
              key={res.id}
              className="bg-white border border-[#E5E0D8] rounded-md overflow-hidden grid grid-cols-1 md:grid-cols-12"
            >
              {res.imageUrl && (
                <div className="md:col-span-4 bg-[#F3EFE8] min-h-[180px]">
                  <img
                    src={res.imageUrl}
                    alt={res.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className={`${res.imageUrl ? 'md:col-span-8' : 'md:col-span-12'} p-6 space-y-3`}>
                <p className="text-xs text-[#64748B]">
                  {res.resourceType} · Audience: {res.audience} · Reviewed {res.lastReviewedAt}
                </p>
                <h2 className="font-serif text-2xl font-semibold text-[#0F2537]">{res.title}</h2>
                <p className="text-sm font-medium text-[#475569]">{res.summary}</p>
                <p className="text-sm text-[#334155] leading-relaxed max-w-prose">{res.content}</p>
                <p className="text-xs text-[#64748B] pt-2 border-t border-[#E5E0D8]">
                  {res.clinicalDisclaimer}
                </p>
                {res.citations.length > 0 && (
                  <div className="flex flex-wrap gap-4 pt-1">
                    {res.citations.map((cit, i) => (
                      <a
                        key={i}
                        href={cit.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#1E40AF] hover:underline"
                      >
                        <span>{cit.label}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
