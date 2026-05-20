'use client';

import { motion, useSpring, useTransform } from 'framer-motion';
import { useEffect } from 'react';

interface CompassProps {
  heading: number | null;
  permissionState: string;
  isAvailable: boolean;
  onRequestPermission: () => void;
  t: (key: string) => string;
}

export function Compass({ heading, permissionState, isAvailable, onRequestPermission, t }: CompassProps) {
  const springHeading = useSpring(0, { stiffness: 80, damping: 20, mass: 0.5 });
  const rotation = useTransform(springHeading, (v) => `rotate(${-v}deg)`);

  useEffect(() => {
    if (heading !== null) {
      springHeading.set(heading);
    }
  }, [heading, springHeading]);

  if (!isAvailable) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 h-72">
        <div className="w-20 h-20 rounded-full border border-[#4a6f50]/30 flex items-center justify-center">
          <span className="text-3xl opacity-30">🧭</span>
        </div>
        <p className="text-[#6b7b6e] text-sm text-center px-6">{t('compassSection.notAvailable')}</p>
      </div>
    );
  }

  if (permissionState === 'prompt') {
    return (
      <div className="flex flex-col items-center justify-center gap-6 h-72">
        <motion.div
          animate={{ scale: [1, 1.05, 1], opacity: [0.6, 1, 0.6] }}
          transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
          className="w-20 h-20 rounded-full border border-[#4a6f50]/40 flex items-center justify-center"
        >
          <span className="text-3xl">🧭</span>
        </motion.div>
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={onRequestPermission}
          className="px-8 py-4 rounded-2xl bg-[#4a6f50] text-[#f5f2eb] font-semibold text-base tracking-wide shadow-lg shadow-[#4a6f50]/20 active:shadow-none transition-shadow"
        >
          {t('compassSection.enableButton')}
        </motion.button>
      </div>
    );
  }

  if (permissionState === 'denied') {
    return (
      <div className="flex flex-col items-center justify-center gap-4 h-72">
        <div className="w-20 h-20 rounded-full border border-red-500/20 flex items-center justify-center">
          <span className="text-3xl opacity-50">🚫</span>
        </div>
        <p className="text-red-400/70 text-sm text-center px-6">{t('errors.permissionDenied')}</p>
      </div>
    );
  }

  if (heading === null) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 h-72">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
          className="w-16 h-16 rounded-full border-2 border-[#4a6f50]/30 border-t-[#4a6f50]"
        />
        <p className="text-[#6b7b6e] text-sm">{t('compassSection.loading')}</p>
      </div>
    );
  }

  return (
    <div className="relative flex items-center justify-center select-none">
      {/* Outer ring */}
      <div className="absolute w-[280px] h-[280px] rounded-full border border-[#2a2a2e]" />
      <div className="absolute w-[260px] h-[260px] rounded-full border border-[#3a3a3f]/60" />

      {/* Cardinal labels (fixed) */}
      <div className="absolute w-[280px] h-[280px]">
        {[
          { label: 'N', x: '50%', y: '4%', color: '#e05555', align: 'center' },
          { label: 'S', x: '50%', y: '89%', color: '#a0bea5', align: 'center' },
          { label: 'E', x: '90%', y: '48%', color: '#a0bea5', align: 'center' },
          { label: 'W', x: '6%', y: '48%', color: '#a0bea5', align: 'center' },
        ].map(({ label, x, y, color }) => (
          <div
            key={label}
            className="absolute transform -translate-x-1/2 -translate-y-1/2 text-xs font-bold tracking-widest"
            style={{ left: x, top: y, color }}
          >
            {label}
          </div>
        ))}
      </div>

      {/* Rotating compass disc */}
      <motion.div
        style={{ transform: rotation as unknown as string }}
        className="w-[220px] h-[220px] relative"
      >
        {/* Compass face */}
        <div className="absolute inset-0 rounded-full bg-[#121214] shadow-[inset_0_0_30px_rgba(0,0,0,0.8)] border border-[#2a2a2e]" />

        {/* Tick marks */}
        {Array.from({ length: 72 }).map((_, i) => {
          const angle = i * 5;
          const isMajor = angle % 45 === 0;
          const isMedium = angle % 15 === 0 && !isMajor;
          return (
            <div
              key={i}
              className="absolute w-full h-full top-0 left-0"
              style={{ transform: `rotate(${angle}deg)` }}
            >
              <div
                className={`absolute top-2 left-1/2 -translate-x-1/2 rounded-full ${
                  isMajor
                    ? 'w-0.5 h-4 bg-[#4a6f50]'
                    : isMedium
                    ? 'w-px h-3 bg-[#3a4a3d]'
                    : 'w-px h-1.5 bg-[#2a3230]'
                }`}
              />
            </div>
          );
        })}

        {/* North indicator (red) */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2">
          <div className="w-0 h-0 border-l-[5px] border-r-[5px] border-b-[20px] border-l-transparent border-r-transparent border-b-[#e05555]" />
        </div>
        {/* South indicator */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
          <div className="w-0 h-0 border-l-[5px] border-r-[5px] border-t-[20px] border-l-transparent border-r-transparent border-t-[#4a6f50]/80" />
        </div>
      </motion.div>

      {/* Center dot */}
      <div className="absolute w-3 h-3 rounded-full bg-[#4a6f50] shadow-[0_0_8px_rgba(74,111,80,0.6)]" />

      {/* Fixed north pointer line */}
      <div className="absolute top-0 left-1/2 w-px h-[30px] bg-gradient-to-b from-[#e05555]/50 to-transparent -translate-x-1/2" />
    </div>
  );
}
