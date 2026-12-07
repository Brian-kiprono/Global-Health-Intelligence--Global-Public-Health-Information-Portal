import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { AuthUser } from '../../shared/types.ts';
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from '../i18n/translations.ts';

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  language: SupportedLanguage;
  highContrast: boolean;
  largeText: boolean;
  setLanguage: (lang: SupportedLanguage) => void;
  setHighContrast: (v: boolean) => void;
  setLargeText: (v: boolean) => void;
  setSession: (token: string, user: AuthUser) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Security: Bearer token is kept strictly in React memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [language, setLanguageState] = useState<SupportedLanguage>('en');
  const [highContrast, setHighContrast] = useState(false);
  const [largeText, setLargeText] = useState(false);

  useEffect(() => {
    const langMeta = SUPPORTED_LANGUAGES.find((l) => l.code === language);
    document.documentElement.lang = language;
    document.documentElement.dir = langMeta?.dir || 'ltr';
  }, [language]);

  useEffect(() => {
    document.documentElement.classList.toggle('a11y-high-contrast', highContrast);
  }, [highContrast]);

  useEffect(() => {
    document.documentElement.classList.toggle('a11y-large-text', largeText);
  }, [largeText]);

  const setSession = useCallback((nextToken: string, nextUser: AuthUser) => {
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const logout = useCallback(async () => {
    if (token) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // Ignore network errors during logout cleanup
      }
    }
    setToken(null);
    setUser(null);
  }, [token]);

  const setLanguage = useCallback((lang: SupportedLanguage) => {
    setLanguageState(lang);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        language,
        highContrast,
        largeText,
        setLanguage,
        setHighContrast,
        setLargeText,
        setSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
