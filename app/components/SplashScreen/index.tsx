'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { ThemeMode } from '../../hooks/useTheme';

interface Props {
  theme: ThemeMode;
  onDone: () => void;
}

export function SplashScreen({ theme, onDone }: Props) {
  const [phase, setPhase] = useState<'in' | 'hold' | 'out'>('in');

  useEffect(() => {
    // in → hold after 600ms
    const t1 = setTimeout(() => setPhase('hold'), 600);
    // hold → out after 2200ms total
    const t2 = setTimeout(() => setPhase('out'), 2200);
    // unmount after fade-out (2200 + 500ms)
    const t3 = setTimeout(() => onDone(), 2700);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [onDone]);

  const isDark = theme === 'dark';

  return (
    <AnimatePresence>
      {phase !== 'out' ? (
        <motion.div
          key="splash"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: isDark ? '#000000' : '#ffffff',
          }}
        >
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
            style={{
              width: '72%',
              maxWidth: 280,
              position: 'relative',
            }}
          >
            <Image
              src={isDark ? '/splash-logo-dark.png' : '/splash-logo-light.png'}
              alt="Agamana"
              width={1200}
              height={403}
              style={{ width: '100%', height: 'auto', objectFit: 'contain' }}
              priority
            />
          </motion.div>

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.45 }}
            style={{
              marginTop: 20,
              fontSize: 12,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: isDark ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.35)',
              fontFamily: '-apple-system, sans-serif',
              fontWeight: 400,
            }}
          >
            Compass
          </motion.p>

          {/* Loading bar */}
          <motion.div
            style={{
              position: 'absolute',
              bottom: 48,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 48,
              height: 2,
              borderRadius: 2,
              background: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)',
              overflow: 'hidden',
            }}
          >
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: '0%' }}
              transition={{ duration: 1.8, ease: 'easeInOut', delay: 0.3 }}
              style={{
                height: '100%',
                background: '#01473A',
                borderRadius: 2,
              }}
            />
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
