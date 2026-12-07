import React from 'react';

export const AboutLegalPage: React.FC<{ mode: 'about' | 'legal' }> = ({ mode }) => {
  return (
    <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <header className="border-b border-[#E5E0D8] pb-6">
        <p className="text-xs font-medium text-[#0F766E]">
          {mode === 'about' ? 'Institutional Mission & Governance' : 'Draft Legal & Policy Framework'}
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0F2537] mt-1">
          {mode === 'about' ? 'About Global Health Intelligence' : 'Legal, Privacy & Editorial Policies'}
        </h1>
        <p className="text-xs text-[#B45309] mt-2">
          Notice: Policy and legal sections below are initial governance drafts requiring institutional legal counsel review prior to official public deployment.
        </p>
      </header>

      <div className="bg-white border border-[#E5E0D8] rounded-md divide-y divide-[#E5E0D8] text-sm text-[#334155] leading-relaxed">
        <section id="mission" className="p-6 space-y-2">
          <h2 className="font-serif text-xl font-semibold text-[#0F2537]">Institutional Independence</h2>
          <p>
            Global Health Intelligence (GHI) is an independent digital public health information and data literacy platform. It is not affiliated with, endorsed by, or an official organ of the World Health Organization (WHO), UNICEF, the World Bank, or any national ministry of health.
          </p>
        </section>

        <section id="medical" className="p-6 space-y-2">
          <h2 className="font-serif text-xl font-semibold text-[#0F2537]">Medical Information Disclaimer (Draft)</h2>
          <p>
            All disease guides, epidemiological summaries, and educational explainers published on GHI are strictly for general public health education and research literacy. They do not constitute medical diagnosis, clinical advice, or emergency triage. Always seek guidance from qualified licensed healthcare professionals or local emergency services for personal health concerns.
          </p>
        </section>

        <section id="editorial" className="p-6 space-y-2">
          <h2 className="font-serif text-xl font-semibold text-[#0F2537]">Editorial & Review Policy (Draft)</h2>
          <p>
            Content entries follow a structured role-based editorial lifecycle (Draft → Pending Review → Approved → Published → Archived). Health topic guides record a review timestamp and non-clinical editorial attribution. Clinical review is never implied unless explicitly documented by a credentialed clinical reviewer.
          </p>
        </section>

        <section id="privacy" className="p-6 space-y-2">
          <h2 className="font-serif text-xl font-semibold text-[#0F2537]">Privacy & Cookie Policy (Draft)</h2>
          <p>
            All public statistics, country profiles, and research tools are accessible without creating an account or accepting tracking cookies. Optional registered accounts store only email, display name, hashed password credentials, saved bookmarks, and accessibility preferences. Newsletter addresses are stored solely with explicit consent.
          </p>
        </section>

        <section id="terms" className="p-6 space-y-2">
          <h2 className="font-serif text-xl font-semibold text-[#0F2537]">Terms of Use & Third-Party Licensing (Draft)</h2>
          <p>
            Platform source code is licensed under the MIT License. External statistical series and biomedical abstracts remain governed by their respective originating licenses (including World Bank CC BY 4.0, WHO open data terms, UNICEF open data terms, and NLM/publisher terms).
          </p>
        </section>

        <section id="accessibility" className="p-6 space-y-2">
          <h2 className="font-serif text-xl font-semibold text-[#0F2537]">Accessibility & Corrections Policy (Draft)</h2>
          <p>
            GHI targets WCAG 2.2 AA conformance: semantic landmarks, keyboard-navigable controls, accessible table alternatives for interactive maps, high-contrast and large-text toggles, and reduced-motion compliance. Statistical or editorial corrections may be submitted to the platform administration team for audit-logged review.
          </p>
        </section>
      </div>
    </div>
  );
};
