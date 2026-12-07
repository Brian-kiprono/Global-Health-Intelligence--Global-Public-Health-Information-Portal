import React, { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { ghiApi } from '../services/api.ts';
import type { DataSource } from '../../shared/types.ts';

export const MethodologyPage: React.FC = () => {
  const [sources, setSources] = useState<DataSource[]>([]);

  useEffect(() => {
    ghiApi.getDataSources().then((res) => setSources(res.sources)).catch(() => {});
  }, []);

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-10 space-y-10">
      <header className="border-b border-[#E5E0D8] pb-6">
        <p className="text-xs font-medium text-[#0F766E]">Data Governance & Provenance</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0F2537] mt-1">
          Data Sources, Methodology & Attribution
        </h1>
        <p className="text-sm text-[#475569] mt-2 max-w-3xl leading-relaxed">
          Public health metrics differ by estimation model, denominator definition, civil registration completeness, and release cycle. GHI preserves original attribution and never blends incompatible definitions or substitutes zero for missing data.
        </p>
      </header>

      <section className="bg-white border border-[#E5E0D8] rounded-md p-6 space-y-4">
        <h2 className="font-serif text-2xl font-semibold text-[#0F2537]">
          Core Data Integrity Principles
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-[#334155] leading-relaxed">
          <div>
            <h3 className="font-semibold text-[#0F2537] mb-1">1. Explicit Provenance Labeling</h3>
            <p>
              Every observation tracks whether it was retrieved via a <strong>Live External API</strong> (e.g., World Bank Open Data, WHO GHO OData, NCBI PubMed) or loaded from our verified <strong>Reference Snapshot</strong> baseline.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-[#0F2537] mb-1">2. Missing Data Is Never Coerced to Zero</h3>
            <p>
              Where surveillance data is unavailable or a condition is non-endemic (such as malaria incidence in non-tropical regions), maps render diagonal hatching and tables explicitly print "Unavailable".
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-[#0F2537] mb-1">3. Original Reporting Periods Preserved</h3>
            <p>
              Health expenditure accounts (WHO GHED) and maternal mortality Bayesian models (UN MMEIG) publish on multi-year lags. Every card and table row displays the exact measurement year.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-[#0F2537] mb-1">4. Independent Platform Identity</h3>
            <p>
              Global Health Intelligence is an independent open-architecture portal. Inclusion of public WHO, World Bank, UNICEF, or PubMed APIs does not imply endorsement by those institutions.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-semibold text-[#0F2537]">
          Integrated Authoritative Data Providers
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {sources.map((src) => (
            <div key={src.id} className="bg-white border border-[#E5E0D8] rounded-md p-5 space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-serif text-lg font-semibold text-[#0F2537]">{src.name}</h3>
                <span className="text-xs font-mono text-[#0F766E] shrink-0">
                  {src.apiAvailable ? 'API Ready' : 'Curated Import'}
                </span>
              </div>
              <p className="text-xs text-[#64748B]">
                License: {src.licenseName} · Cadence: {src.updateCadence} · API Key Required:{' '}
                {src.requiresKey ? 'Yes' : 'No'}
              </p>
              <p className="text-xs text-[#334155] leading-relaxed">{src.attributionText}</p>
              <p className="text-xs text-[#64748B]">
                Sync Status: <span className="font-mono">{src.lastSyncStatus}</span>
                {src.lastSyncedAt ? ` (Last sync: ${src.lastSyncedAt.slice(0, 10)})` : ' (Using verified baseline until admin sync)'}
              </p>
              <a
                href={src.portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E40AF] hover:underline"
              >
                <span>Visit Official Data Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
