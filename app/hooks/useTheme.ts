'use client';

import { useState, useEffect } from 'react';

export type ThemeMode = 'light' | 'dark';

export function useTheme() {
  const [mode, setMode] = useState<ThemeMode>('dark');

  useEffect(() => {
    // On first load: read stored preference, else detect system
    const stored = localStorage.getItem('agamana_theme') as ThemeMode | null;
    if (stored === 'light' || stored === 'dark') {
      setMode(stored);
      applyTheme(stored);
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const initial: ThemeMode = prefersDark ? 'dark' : 'light';
      setMode(initial);
      applyTheme(initial);
    }
  }, []);

  const setTheme = (m: ThemeMode) => {
    setMode(m);
    localStorage.setItem('agamana_theme', m);
    applyTheme(m);
  };

  return { mode, setTheme };
}

function applyTheme(mode: ThemeMode) {
  document.documentElement.setAttribute('data-theme', mode);
}
