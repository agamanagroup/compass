'use client';

import { motion } from 'framer-motion';
import { Language } from '../../types';

interface LanguageSwitcherProps {
  current: Language;
  onChange: (lang: Language) => void;
}

export function LanguageSwitcher({ current, onChange }: LanguageSwitcherProps) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 2,
      background: 'var(--bg-card)',
      borderRadius: 10,
      padding: 3,
      border: '1px solid var(--border)',
    }}>
      {(['en', 'kn'] as Language[]).map((lang) => (
        <motion.button
          key={lang}
          whileTap={{ scale: 0.94 }}
          onClick={() => onChange(lang)}
          style={{
            position: 'relative',
            padding: '5px 10px',
            borderRadius: 7,
            fontSize: 12,
            fontWeight: current === lang ? 600 : 400,
            color: current === lang ? 'var(--text-hero)' : 'var(--text-muted)',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            transition: 'color 0.2s',
            zIndex: 1,
          }}
        >
          {current === lang && (
            <motion.div
              layoutId="lang-pill"
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 7,
                background: 'var(--bg-raised)',
                zIndex: -1,
              }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            />
          )}
          {lang === 'en' ? 'EN' : 'ಕನ್ನಡ'}
        </motion.button>
      ))}
    </div>
  );
}
