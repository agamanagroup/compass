'use client';

import { useState, useEffect } from 'react';

export type ThemeMode = 'auto' | 'light' | 'dark';

export function useTheme() {
  const [mode, setMode] = useState<ThemeMode>('auto');

  useEffect(() => {
    const stored = (localStorage.getItem('agamana_theme') as ThemeMode) || 'auto';
    setMode(stored);
    applyTheme(stored);
  }, []);

  const setTheme = (m: ThemeMode) => {
    setMode(m);
    localStorage.setItem('agamana_theme', m);
    applyTheme(m);
  };

  return { mode, setTheme };
}

function applyTheme(mode: ThemeMode) {
  const root = document.documentElement;
  root.removeAttribute('data-theme');
  if (mode === 'light') root.setAttribute('data-theme', 'light');
  if (mode === 'dark')  root.setAttribute('data-theme', 'dark');
  // 'auto' = follow system (no attribute = CSS media query wins)
}
