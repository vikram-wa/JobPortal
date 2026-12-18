import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { LANDING_COPY, LANGUAGES, TRANSLATIONS } from '../translations';
import { getUiTranslations } from '../locales/uiTranslations';

const STORAGE_KEY = 'careersetu-language';

function getInitialLanguage() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return LANGUAGES.some((item) => item.code === saved) ? saved : 'mr';
  } catch {
    return 'mr';
  }
}

function buildTranslationBundle(langCode) {
  const ui = getUiTranslations(langCode);
  const base = TRANSLATIONS[langCode] || TRANSLATIONS.en;
  const t = {
    ...LANDING_COPY,
    ...base,
    ...ui.landing
  };
  const activeLanguage = LANGUAGES.find((item) => item.code === langCode) || LANGUAGES[0];
  return { activeLanguage, t, ui };
}

const DEFAULT_BUNDLE = buildTranslationBundle('en');

const LanguageContext = createContext({
  lang: 'en',
  setLang: () => {},
  languages: LANGUAGES,
  ...DEFAULT_BUNDLE
});

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(getInitialLanguage);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
  }, [lang]);

  const value = useMemo(() => {
    const bundle = buildTranslationBundle(lang);
    return {
      lang,
      setLang,
      languages: LANGUAGES,
      ...bundle
    };
  }, [lang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(overrideLang = null) {
  const ctx = useContext(LanguageContext);
  if (overrideLang && overrideLang !== ctx.lang) {
    return {
      ...ctx,
      lang: overrideLang,
      ...buildTranslationBundle(overrideLang)
    };
  }
  return ctx;
}
