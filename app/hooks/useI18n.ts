'use client';

import { useState, useEffect, useCallback } from 'react';
import { Language } from '../types';
import { loadTranslations, t as translate, getStoredLanguage, setStoredLanguage } from '../lib/i18n';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Translations = Record<string, any>;

export function useI18n() {
  const [lang, setLang] = useState<Language>('en');
  const [translations, setTranslations] = useState<Translations>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const stored = getStoredLanguage();
    setLang(stored);
    loadTranslations(stored).then((data) => {
      setTranslations(data);
      setLoaded(true);
    });
  }, []);

  const switchLanguage = useCallback(async (newLang: Language) => {
    setLang(newLang);
    setStoredLanguage(newLang);
    const data = await loadTranslations(newLang);
    setTranslations(data);
  }, []);

  const t = useCallback(
    (key: string) => {
      if (!loaded) return key;
      return translate(translations, key);
    },
    [translations, loaded]
  );

  return { lang, t, switchLanguage, loaded };
}
