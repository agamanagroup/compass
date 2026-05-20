'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { getDirectionFromHeading } from '../../lib/compass';

interface DirectionCardProps {
  heading: number | null;
  t: (key: string) => string;
}

export function DirectionCard({ heading, t }: DirectionCardProps) {
  if (heading === null) {
    return (
      <div className="flex flex-col items-center gap-2 py-4">
        <div style={{
          width: 180, height: 52,
          borderRadius: 8,
          background: 'var(--bg-card)',
          animation: 'pulse 1.5s ease-in-out infinite',
        }} />
        <div style={{
          width: 120, height: 24,
          borderRadius: 6,
          background: 'var(--bg-card)',
          animation: 'pulse 1.5s ease-in-out infinite',
        }} />
      </div>
    );
  }

  const dir = getDirectionFromHeading(heading);
  const deg = Math.round(heading);

  return (
    <div className="flex flex-col items-center">
      {/* Large heading display — Apple-style */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${deg}-${dir.key}`}
          initial={{ opacity: 0.5, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
          className="flex items-baseline gap-3 leading-none"
        >
          <span style={{
            fontSize: 72,
            fontWeight: 200,
            letterSpacing: '-0.02em',
            color: 'var(--text-hero)',
            lineHeight: 1,
            fontVariantNumeric: 'tabular-nums',
          }}>
            {deg}°
          </span>
          <span style={{
            fontSize: 56,
            fontWeight: 200,
            color: 'var(--text-hero)',
            lineHeight: 1,
          }}>
            {t(`directions.${dir.key}`).charAt(0)}
          </span>
        </motion.div>
      </AnimatePresence>

      {/* Full direction name */}
      <AnimatePresence mode="wait">
        <motion.p
          key={dir.key}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          style={{
            fontSize: 15,
            color: 'var(--text-muted)',
            marginTop: 6,
            letterSpacing: '0.04em',
            fontWeight: 400,
          }}
        >
          {t(`directions.${dir.key}`)}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
