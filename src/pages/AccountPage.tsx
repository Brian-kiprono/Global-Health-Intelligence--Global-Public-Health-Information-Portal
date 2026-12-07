import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, LogOut } from 'lucide-react';
import { ghiApi } from '../services/api.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { SUPPORTED_LANGUAGES } from '../i18n/translations.ts';
import type { SavedItem } from '../../shared/types.ts';

export const AccountPage: React.FC = () => {
  const { user, token, logout, language, setLanguage, highContrast, setHighContrast, largeText, setLargeText } =
    useAuth();
  const navigate = useNavigate();
  const [bookmarks, setBookmarks] = useState<SavedItem[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !token) {
      navigate('/auth');
      return;
    }
    ghiApi.getBookmarks(token).then((res) => setBookmarks(res.bookmarks)).catch(() => {});
  }, [user, token, navigate]);

  if (!user || !token) return null;

  async function handleRemoveBookmark(id: number) {
    if (!token) return;
    await ghiApi.deleteBookmark(token, id);
    setBookmarks((prev) => prev.filter((b) => b.id !== id));
  }

  async function handleSavePrefs() {
    if (!token) return;
    await ghiApi.savePreferences(token, { language, highContrast, largeText });
    setStatusMsg('Preferences saved to your account.');
  }

  function resolveUrl(item: SavedItem): string {
    if (item.itemType === 'country') return `/countries/${item.itemKey}`;
    if (item.itemType === 'indicator') return `/dashboard?indicator=${item.itemKey}`;
    if (item.itemType === 'topic') return `/topics/${item.itemKey}`;
    return '/research';
  }

  return (
    <div className="max-w-[1040px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <header className="border-b border-[#E5E0D8] pb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#0F766E]">
            Account · Role: {user.role.replace('_', ' ')}
          </p>
          <h1 className="font-serif text-3xl font-semibold text-[#0F2537] mt-1">
            {user.displayName}
          </h1>
          <p className="text-xs text-[#64748B] mt-1">{user.email}</p>
        </div>

        <div className="flex items-center gap-3">
          {['EDITOR', 'REVIEWER', 'ADMINISTRATOR', 'SUPER_ADMIN'].includes(user.role) && (
            <Link
              to="/admin"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#1E40AF] rounded hover:bg-[#1E3A8A]"
            >
              Open Admin CMS
            </Link>
          )}
          <button
            type="button"
            onClick={() => logout().then(() => navigate('/'))}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#E5E0D8] bg-white rounded hover:border-[#0F2537] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <section className="lg:col-span-7 bg-white border border-[#E5E0D8] rounded-md p-6 space-y-4">
          <h2 className="font-serif text-xl font-semibold text-[#0F2537]">
            Saved Countries, Indicators & Research
          </h2>
          {bookmarks.length === 0 ? (
            <p className="text-sm text-[#64748B]">
              No saved items yet. Use "Save" buttons on any Country Profile, Indicator Dashboard, Health Topic, or Publication to bookmark items here.
            </p>
          ) : (
            <ul className="divide-y divide-[#E5E0D8]">
              {bookmarks.map((item) => (
                <li key={item.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#64748B] uppercase">{item.itemType}</p>
                    <Link to={resolveUrl(item)} className="text-sm font-medium text-[#0F2537] hover:text-[#1E40AF] hover:underline">
                      {item.label}
                    </Link>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveBookmark(item.id)}
                    aria-label={`Remove ${item.label}`}
                    className="p-1.5 text-[#64748B] hover:text-[#B91C1C] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="lg:col-span-5 bg-white border border-[#E5E0D8] rounded-md p-6 space-y-4">
          <h2 className="font-serif text-xl font-semibold text-[#0F2537]">
            Accessibility & Language Preferences
          </h2>
          <div className="space-y-3 text-sm">
            <div>
              <label htmlFor="pref-lang" className="block text-xs font-semibold text-[#0F2537] mb-1">
                Interface Language
              </label>
              <select
                id="pref-lang"
                value={language}
                onChange={(e) => setLanguage(e.target.value as typeof language)}
                className="w-full px-3 py-2 text-sm border border-[#E5E0D8] rounded bg-[#FBF9F5]"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>
            <label className="flex items-center gap-2 text-xs text-[#334155] cursor-pointer">
              <input
                type="checkbox"
                checked={highContrast}
                onChange={(e) => setHighContrast(e.target.checked)}
              />
              <span>High-contrast ink & borders</span>
            </label>
            <label className="flex items-center gap-2 text-xs text-[#334155] cursor-pointer">
              <input
                type="checkbox"
                checked={largeText}
                onChange={(e) => setLargeText(e.target.checked)}
              />
              <span>Larger base font size (18px)</span>
            </label>
            <button
              type="button"
              onClick={handleSavePrefs}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0F2537] hover:bg-[#1E3A52] rounded cursor-pointer"
            >
              Save Preferences
            </button>
            {statusMsg && <p className="text-xs text-[#0F766E]">{statusMsg}</p>}
          </div>
        </section>
      </div>
    </div>
  );
};
