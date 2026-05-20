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
      <div className="flex items-center justify-center gap-6 px-6 py-5">
        <div className="h-8 w-24 rounded-lg bg-[#1e1e22] animate-pulse" />
        <div className="h-12 w-16 rounded-lg bg-[#1e1e22] animate-pulse" />
      </div>
    );
  }

  const dir = getDirectionFromHeading(heading);
  const directionName = t(`directions.${dir.key}`);

  return (
    <div className="flex items-center justify-between gap-4 px-6 py-5">
      {/* Direction name */}
      <AnimatePresence mode="wait">
        <motion.div
          key={dir.key}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
        >
          <p className="text-[10px] text-[#6b7b6e] uppercase tracking-[0.15em] mb-0.5">{t('compassSection.facing')}</p>
          <p className="text-[#d4d0c8] text-xl font-semibold tracking-tight">{directionName}</p>
        </motion.div>
      </AnimatePresence>

      {/* Divider */}
      <div className="w-px h-10 bg-[#2a2a2e]" />

      {/* Degrees */}
      <div className="text-right">
        <p className="text-[10px] text-[#6b7b6e] uppercase tracking-[0.15em] mb-0.5">{t('compassSection.heading')}</p>
        <motion.p
          className="text-[#f5f2eb] text-3xl font-light tabular-nums tracking-tight"
          key={Math.round(heading)}
          animate={{ opacity: [0.7, 1] }}
          transition={{ duration: 0.1 }}
        >
          {Math.round(heading)}°
        </motion.p>
      </div>
    </div>
  );
}
