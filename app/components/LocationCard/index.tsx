'use client';

import { motion } from 'framer-motion';
import { LocationState } from '../../types';
import { formatCoordinate, formatTimestamp } from '../../lib/geolocation';

interface LocationCardProps {
  location: LocationState;
  onFetch: () => void;
  t: (key: string) => string;
}

export function LocationCard({ location, onFetch, t }: LocationCardProps) {
  const { latitude, longitude, accuracy, timestamp, permissionState, error, mapsLink } = location;

  const isLoading = permissionState === 'loading';
  const hasFix = latitude !== null && longitude !== null;
  const isDenied = permissionState === 'denied';

  return (
    <div className="px-5 pb-5">
      <div className="rounded-2xl bg-[#141416] border border-[#242428] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-[#1e1e22]">
          <div className="flex items-center gap-2">
            <div className={`w-1.5 h-1.5 rounded-full ${hasFix ? 'bg-[#4a6f50]' : isLoading ? 'bg-amber-500 animate-pulse' : 'bg-[#444]'}`} />
            <span className="text-[10px] text-[#6b7b6e] uppercase tracking-[0.15em] font-medium">{t('location.title')}</span>
          </div>
          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={onFetch}
            disabled={isLoading}
            className="text-[10px] text-[#4a6f50] uppercase tracking-widest font-medium py-1 px-2 rounded-lg active:bg-[#4a6f50]/10 transition-colors disabled:opacity-40"
          >
            {isLoading ? t('location.loading') : hasFix ? '↻' : t('location.retry')}
          </motion.button>
        </div>

        {/* Content */}
        <div className="px-4 py-3">
          {isLoading && (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-4 bg-[#1e1e22] rounded animate-pulse" style={{ width: `${60 + i * 10}%` }} />
              ))}
            </div>
          )}

          {isDenied && (
            <div className="py-2">
              <p className="text-red-400/60 text-xs">{t('errors.permissionDenied')}</p>
            </div>
          )}

          {error && !isDenied && !isLoading && (
            <div className="flex items-center justify-between py-1">
              <p className="text-[#6b7b6e] text-xs">{t('location.unavailable')}</p>
              <motion.button
                whileTap={{ scale: 0.94 }}
                onClick={onFetch}
                className="text-[#4a6f50] text-xs underline underline-offset-2"
              >
                {t('location.retry')}
              </motion.button>
            </div>
          )}

          {!isLoading && !error && !hasFix && (
            <div className="flex items-center justify-between py-1">
              <p className="text-[#6b7b6e] text-xs">{t('location.notCaptured')}</p>
              <motion.button
                whileTap={{ scale: 0.94 }}
                onClick={onFetch}
                className="text-[#4a6f50] text-xs underline underline-offset-2"
              >
                {t('location.retry')}
              </motion.button>
            </div>
          )}

          {hasFix && (
            <div className="space-y-2">
              <Row label={t('location.latitude')} value={formatCoordinate(latitude!, true)} />
              <Row label={t('location.longitude')} value={formatCoordinate(longitude!, false)} />
              {accuracy !== null && (
                <Row label={t('location.accuracy')} value={`±${Math.round(accuracy)} ${t('location.meters')}`} accent />
              )}
              {timestamp !== null && (
                <Row label={t('location.timestamp')} value={formatTimestamp(timestamp)} />
              )}
            </div>
          )}
        </div>

        {/* Maps link */}
        {mapsLink && (
          <div className="border-t border-[#1e1e22] px-4 py-3">
            <motion.a
              href={mapsLink}
              target="_blank"
              rel="noopener noreferrer"
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-2 text-[#4a6f50] text-xs font-medium"
            >
              <span className="text-base">📍</span>
              <span>{t('location.openMaps')}</span>
              <span className="ml-auto text-[#3a4a3d]">↗</span>
            </motion.a>
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <span className="text-[10px] text-[#5a6a5e] uppercase tracking-widest flex-shrink-0">{label}</span>
      <span className={`text-xs font-mono text-right ${accent ? 'text-[#a0bea5]' : 'text-[#b0b0a0]'}`}>{value}</span>
    </div>
  );
}
