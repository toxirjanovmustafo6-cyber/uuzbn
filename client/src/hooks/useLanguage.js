import { useCallback, useEffect, useState } from 'react';
import { SUPPORTED_LANGUAGES, translations } from '../i18n/translations.js';

const LANG_STORAGE_KEY = 'uuzbn_lang_v1';

function readInitialLanguage() {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved && SUPPORTED_LANGUAGES.includes(saved)) {
      return saved;
    }
  } catch {
    // ignore
  }
  return 'uz';
}

export function useLanguage() {
  const [language, setLanguageState] = useState(readInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // ignore
    }
  }, [language]);

  const setLanguage = useCallback((lang) => {
    if (SUPPORTED_LANGUAGES.includes(lang)) {
      setLanguageState(lang);
    }
  }, []);

  return {
    language,
    setLanguage,
    t: translations[language] || translations.uz,
  };
}
