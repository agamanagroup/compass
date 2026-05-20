'use client';

import { motion } from 'framer-motion';
import { ThemeMode } from '../../hooks/useTheme';

interface Props {
  mode: ThemeMode;
  onChange: (m: ThemeMode) => void;
}

export function ThemeToggle({ mode, onChange }: Props) {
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
      {([
        { value: 'light' as ThemeMode, icon: '☀️', label: 'Light' },
        { value: 'dark'  as ThemeMode, icon: '🌙', label: 'Dark'  },
      ]).map(({ value, icon, label }) => (
        <motion.button
          key={value}
          whileTap={{ scale: 0.9 }}
          onClick={() => onChange(value)}
          title={label}
          style={{
            position: 'relative',
            width: 32,
            height: 32,
            borderRadius: 50,
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 15,
          }}
        >
          {mode === value && (
            <motion.div
              layoutId="theme-pill"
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
          <span style={{ position: 'relative', zIndex: 1 }}>{icon}</span>
        </motion.button>
      ))}
    </div>
  );
}
