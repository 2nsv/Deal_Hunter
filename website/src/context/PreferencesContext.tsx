import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { UI_STRINGS, type Language, type TranslationKeys } from '../i18n/translations';

export type ThemeMode = 'light' | 'dark';

interface PreferencesContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  lang: Language;
  isRtl: boolean;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (key: TranslationKeys) => string;
}

const PreferencesContext = createContext<PreferencesContextValue | undefined>(undefined);

function getInitialTheme(): ThemeMode {
  try {
    const stored = localStorage.getItem('dh_theme');
    if (stored === 'dark' || stored === 'light') return stored;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // ignore storage errors
  }
  return 'light';
}

function getInitialLang(): Language {
  try {
    const stored = localStorage.getItem('dh_lang');
    if (stored === 'ar' || stored === 'en') return stored;
  } catch {
    // ignore storage errors
  }
  return 'en';
}

export const PreferencesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [lang, setLangState] = useState<Language>(getInitialLang);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('dh_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('dh_lang', lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const setLang = (next: Language) => {
    setLangState(next);
  };

  const toggleLang = () => {
    setLangState((prev) => (prev === 'en' ? 'ar' : 'en'));
  };

  const value = useMemo<PreferencesContextValue>(() => {
    const dict = UI_STRINGS[lang];
    return {
      theme,
      toggleTheme,
      lang,
      isRtl: lang === 'ar',
      setLang,
      toggleLang,
      t: (key: TranslationKeys) => dict[key],
    };
  }, [theme, lang]);

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
};

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used inside PreferencesProvider');
  }
  return ctx;
}
