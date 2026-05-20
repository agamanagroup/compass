import { Language } from '../types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Translations = Record<string, any>;

const cache: Partial<Record<Language, Translations>> = {};

export async function loadTranslations(lang: Language): Promise<Translations> {
  if (cache[lang]) return cache[lang]!;
  const res = await fetch(`/locales/${lang}.json`);
  const data = await res.json();
  cache[lang] = data;
  return data;
}

export function t(translations: Translations, key: string): string {
  const parts = key.split('.');
  let current: unknown = translations;
  for (const part of parts) {
    if (typeof current !== 'object' || current === null) return key;
    current = (current as Record<string, unknown>)[part];
  }
  return typeof current === 'string' ? current : key;
}

export function getStoredLanguage(): Language {
  if (typeof window === 'undefined') return 'en';
  return (localStorage.getItem('agamana_lang') as Language) || 'en';
}

export function setStoredLanguage(lang: Language): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('agamana_lang', lang);
}
