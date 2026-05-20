'use client';

import { motion } from 'framer-motion';
import { Language } from '../../types';

interface Props {
  current: Language;
  onChange: (lang: Language) => void;
}

export function LanguageSwitcher({ current, onChange }: Props) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: 50,
      padding: 3,
      gap: 2,
      flexShrink: 0,
    }}>
      {(['en', 'kn'] as Language[]).map((lang) => (
        <motion.button
          key={lang}
          whileTap={{ scale: 0.9 }}
          onClick={() => onChange(lang)}
          style={{
            position: 'relative',
            height: 32,
            padding: '0 10px',
            borderRadius: 50,
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            fontSize: 12,
            fontWeight: current === lang ? 600 : 400,
            color: current === lang ? 'var(--text-hero)' : 'var(--text-muted)',
            whiteSpace: 'nowrap',
          }}
        >
          {current === lang && (
            <motion.div
              layoutId="lang-pill"
              style={{
                position: 'absolute', inset: 0,
                borderRadius: 50,
                background: 'var(--bg-raised)',
                boxShadow: 'var(--card-shadow)',
                zIndex: 0,
              }}
              transition={{ type: 'spring', stiffness: 500, damping: 35 }}
            />
          )}
          <span style={{ position: 'relative', zIndex: 1 }}>
            {lang === 'en' ? 'EN' : 'ಕನ್ನಡ'}
          </span>
        </motion.button>
      ))}
    </div>
  );
}
