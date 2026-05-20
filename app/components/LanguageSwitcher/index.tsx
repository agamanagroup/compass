'use client';

import { motion } from 'framer-motion';
import { Language } from '../../types';

interface LanguageSwitcherProps {
  current: Language;
  onChange: (lang: Language) => void;
}

export function LanguageSwitcher({ current, onChange }: LanguageSwitcherProps) {
  return (
    <div className="flex items-center gap-1 bg-[#1a1a1e] rounded-xl p-1 border border-[#242428]">
      {(['en', 'kn'] as Language[]).map((lang) => (
        <motion.button
          key={lang}
          whileTap={{ scale: 0.95 }}
          onClick={() => onChange(lang)}
          className={`relative px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-200 ${
            current === lang ? 'text-[#f5f2eb]' : 'text-[#6b7b6e]'
          }`}
        >
          {current === lang && (
            <motion.div
              layoutId="lang-bg"
              className="absolute inset-0 bg-[#2a2a30] rounded-lg"
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            />
          )}
          <span className="relative z-10">{lang === 'en' ? 'EN' : 'ಕನ್ನಡ'}</span>
        </motion.button>
      ))}
    </div>
  );
}
