import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Menu, X, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { SUPPORTED_LANGUAGES, t } from '../i18n/translations.ts';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, language, setLanguage, highContrast, setHighContrast, largeText, setLargeText } =
    useAuth();
  const [exploreOpen, setExploreOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);
  const exploreRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setExploreOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (exploreRef.current && !exploreRef.current.contains(e.target as Node)) {
        setExploreOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors pb-0.5 ${
      isActive
        ? 'text-[#0F2537] border-b-2 border-[#1E40AF]'
        : 'text-[#475569] hover:text-[#0F2537]'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#0F2537]">
      {/* Skip to content link for keyboard and screen reader accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#0F2537] focus:text-white focus:rounded"
      >
        Skip to main content
      </a>

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E5E0D8]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <Link
            to="/"
            className="font-serif text-lg sm:text-xl font-semibold tracking-tight text-[#0F2537] whitespace-nowrap shrink-0"
          >
            {t(language, 'brand')}
          </Link>

          {/* Zone 2: Concise single-line primary navigation links */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Primary navigation">
            <NavLink to="/dashboard" className={navLinkClass}>
              {t(language, 'navDashboard')}
            </NavLink>
            <NavLink to="/countries" className={navLinkClass}>
              {t(language, 'navCountries')}
            </NavLink>
            <NavLink to="/topics" className={navLinkClass}>
              {t(language, 'navTopics')}
            </NavLink>
            <NavLink to="/research" className={navLinkClass}>
              {t(language, 'navResearch')}
            </NavLink>

            <div className="relative" ref={exploreRef}>
              <button
                type="button"
                onClick={() => setExploreOpen((v) => !v)}
                aria-expanded={exploreOpen}
                className="inline-flex items-center gap-1 text-sm font-medium text-[#475569] hover:text-[#0F2537] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t(language, 'navExplore')}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {exploreOpen && (
                <div
                  className="absolute right-0 mt-3 w-72 bg-white border border-[#E5E0D8] rounded-md shadow-lg py-2 z-50"
                  role="menu"
                >
                  <Link
                    to="/search"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-[#0F2537] hover:bg-[#FBF9F5]"
                    role="menuitem"
                  >
                    <Search className="w-4 h-4 text-[#1E40AF]" />
                    <span>Global Search</span>
                  </Link>
                  <Link
                    to="/compare"
                    className="block px-4 py-2 text-sm text-[#0F2537] hover:bg-[#FBF9F5]"
                    role="menuitem"
                  >
                    Country Comparison Matrix
                  </Link>
                  <Link
                    to="/campaigns"
                    className="block px-4 py-2 text-sm text-[#0F2537] hover:bg-[#FBF9F5]"
                    role="menuitem"
                  >
                    Health Campaigns Directory
                  </Link>
                  <Link
                    to="/news"
                    className="block px-4 py-2 text-sm text-[#0F2537] hover:bg-[#FBF9F5]"
                    role="menuitem"
                  >
                    Public Health News & Updates
                  </Link>
                  <Link
                    to="/education"
                    className="block px-4 py-2 text-sm text-[#0F2537] hover:bg-[#FBF9F5]"
                    role="menuitem"
                  >
                    Health Education Center
                  </Link>
                  <div className="my-1 border-t border-[#E5E0D8]" />
                  <Link
                    to="/methodology"
                    className="block px-4 py-2 text-sm text-[#475569] hover:bg-[#FBF9F5]"
                    role="menuitem"
                  >
                    Data Sources & Methodology
                  </Link>
                  <Link
                    to="/about"
                    className="block px-4 py-2 text-sm text-[#475569] hover:bg-[#FBF9F5]"
                    role="menuitem"
                  >
                    About & Governance
                  </Link>
                  {user && ['EDITOR', 'REVIEWER', 'ADMINISTRATOR', 'SUPER_ADMIN'].includes(user.role) && (
                    <Link
                      to="/admin"
                      className="block px-4 py-2 text-sm font-medium text-[#1E40AF] hover:bg-[#FBF9F5]"
                      role="menuitem"
                    >
                      Admin & CMS Console
                    </Link>
                  )}
                </div>
              )}
            </div>
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to={user ? '/account' : '/auth'}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#0F2537] rounded hover:bg-[#1E3A52] transition-colors whitespace-nowrap shrink-0"
            >
              {user ? `${user.displayName}` : t(language, 'signIn')}
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 text-[#0F2537] border border-[#E5E0D8] rounded"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Purpose-built Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            className="lg:hidden border-t border-[#E5E0D8] bg-white px-4 py-4 space-y-2"
            aria-label="Mobile navigation"
          >
            <div className="grid grid-cols-2 gap-2 text-sm">
              <Link to="/dashboard" className="px-3 py-2.5 rounded bg-[#FBF9F5] font-medium">
                {t(language, 'navDashboard')}
              </Link>
              <Link to="/countries" className="px-3 py-2.5 rounded bg-[#FBF9F5] font-medium">
                {t(language, 'navCountries')}
              </Link>
              <Link to="/compare" className="px-3 py-2.5 rounded bg-[#FBF9F5] font-medium">
                Compare Countries
              </Link>
              <Link to="/topics" className="px-3 py-2.5 rounded bg-[#FBF9F5] font-medium">
                {t(language, 'navTopics')}
              </Link>
              <Link to="/research" className="px-3 py-2.5 rounded bg-[#FBF9F5] font-medium">
                {t(language, 'navResearch')}
              </Link>
              <Link to="/campaigns" className="px-3 py-2.5 rounded bg-[#FBF9F5] font-medium">
                Campaigns
              </Link>
              <Link to="/news" className="px-3 py-2.5 rounded bg-[#FBF9F5] font-medium">
                News & Updates
              </Link>
              <Link to="/education" className="px-3 py-2.5 rounded bg-[#FBF9F5] font-medium">
                Education
              </Link>
              <Link to="/search" className="px-3 py-2.5 rounded bg-[#FBF9F5] font-medium">
                Global Search
              </Link>
              <Link to="/methodology" className="px-3 py-2.5 rounded bg-[#FBF9F5] font-medium">
                Data Sources
              </Link>
              <Link to={user ? '/account' : '/auth'} className="px-3 py-2.5 rounded bg-[#0F2537] text-white font-medium">
                {user ? 'Account' : t(language, 'signIn')}
              </Link>
              <Link to="/admin" className="px-3 py-2.5 rounded bg-[#FBF9F5] font-medium text-[#1E40AF]">
                Admin CMS
              </Link>
            </div>
          </nav>
        )}
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      {/* Institutional Footer with Governance, Disclaimers, Language & Accessibility Controls */}
      <footer className="bg-[#0F2537] text-slate-200 border-t border-[#1E3A52] mt-16">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-12">
          <div className="pb-6 mb-8 border-b border-white/15 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
              {t(language, 'disclaimerBanner')}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/search')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white/10 hover:bg-white/20 text-white rounded transition-colors cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Search Portal</span>
              </button>
              <button
                type="button"
                onClick={() => setA11yOpen((v) => !v)}
                className="px-3 py-1.5 text-xs font-medium bg-white/10 hover:bg-white/20 text-white rounded transition-colors cursor-pointer"
              >
                Accessibility & Language ({language.toUpperCase()})
              </button>
            </div>
          </div>

          {a11yOpen && (
            <div className="mb-8 p-4 rounded bg-[#16324A] border border-white/15 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <label htmlFor="lang-select" className="block font-semibold text-white mb-1.5">
                  Interface Language (Shell Localization)
                </label>
                <select
                  id="lang-select"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as typeof language)}
                  className="w-full bg-[#0F2537] border border-white/20 rounded px-2.5 py-1.5 text-white"
                >
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.label}
                    </option>
                  ))}
                </select>
                <p className="text-slate-300 mt-1">
                  {SUPPORTED_LANGUAGES.find((l) => l.code === language)?.reviewNote}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <input
                  id="a11y-contrast"
                  type="checkbox"
                  checked={highContrast}
                  onChange={(e) => setHighContrast(e.target.checked)}
                  className="w-4 h-4"
                />
                <label htmlFor="a11y-contrast" className="text-white cursor-pointer">
                  High-contrast borders & ink mode
                </label>
              </div>
              <div className="flex items-center gap-3">
                <input
                  id="a11y-text"
                  type="checkbox"
                  checked={largeText}
                  onChange={(e) => setLargeText(e.target.checked)}
                  className="w-4 h-4"
                />
                <label htmlFor="a11y-text" className="text-white cursor-pointer">
                  Increased base typography scale (18px)
                </label>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 text-sm">
            <div>
              <h4 className="font-serif text-base font-semibold text-white mb-3">Observatory</h4>
              <ul className="space-y-2 text-xs text-slate-300">
                <li><Link to="/dashboard" className="hover:text-white">Global Health Dashboard</Link></li>
                <li><Link to="/countries" className="hover:text-white">Country Profiles</Link></li>
                <li><Link to="/compare" className="hover:text-white">Country Comparison</Link></li>
                <li><Link to="/methodology" className="hover:text-white">Data Sources & Methodology</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-serif text-base font-semibold text-white mb-3">Knowledge & Research</h4>
              <ul className="space-y-2 text-xs text-slate-300">
                <li><Link to="/topics" className="hover:text-white">Diseases & Health Topics</Link></li>
                <li><Link to="/research" className="hover:text-white">Publications Library</Link></li>
                <li><Link to="/education" className="hover:text-white">Health Education Center</Link></li>
                <li><Link to="/search" className="hover:text-white">Global Search</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-serif text-base font-semibold text-white mb-3">Public Outreach</h4>
              <ul className="space-y-2 text-xs text-slate-300">
                <li><Link to="/campaigns" className="hover:text-white">Health Campaigns</Link></li>
                <li><Link to="/news" className="hover:text-white">News & Surveillance Updates</Link></li>
                <li><Link to="/account" className="hover:text-white">Saved Workspace</Link></li>
                <li><Link to="/admin" className="hover:text-white">Editorial & Admin CMS</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-serif text-base font-semibold text-white mb-3">Governance & Legal (Drafts)</h4>
              <ul className="space-y-2 text-xs text-slate-300">
                <li><Link to="/about" className="hover:text-white">About & Editorial Policy</Link></li>
                <li><Link to="/legal#privacy" className="hover:text-white">Privacy & Cookie Policy (Draft)</Link></li>
                <li><Link to="/legal#terms" className="hover:text-white">Terms of Use (Draft)</Link></li>
                <li><Link to="/legal#medical" className="hover:text-white">Medical Information Disclaimer</Link></li>
                <li><Link to="/legal#accessibility" className="hover:text-white">Accessibility & Corrections</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
            <span>© 2026 Global Health Intelligence. Independent public health information portal.</span>
            <span>Primary external sources: World Bank Open Data, WHO GHO, UNICEF Data, NCBI PubMed.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
