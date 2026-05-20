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
  const hasFix    = latitude !== null && longitude !== null;
  const isDenied  = permissionState === 'denied';

  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: 16,
      overflow: 'hidden',
    }}>
      {/* Header row */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 14px',
        borderBottom: '1px solid var(--border)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{
            width: 6, height: 6,
            borderRadius: '50%',
            background: hasFix ? '#74C58F' : isLoading ? '#f59e0b' : 'var(--tick-minor)',
            boxShadow: hasFix ? '0 0 6px #74C58F88' : 'none',
            transition: 'background 0.3s',
          }} />
          <span style={{
            fontSize: 10,
            color: 'var(--text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.14em',
            fontWeight: 500,
          }}>
            {t('location.title')}
          </span>
        </div>

        <motion.button
          whileTap={{ scale: 0.93 }}
          onClick={onFetch}
          disabled={isLoading}
          style={{
            fontSize: 10,
            color: '#01473A',
            textTransform: 'uppercase',
            letterSpacing: '0.12em',
            fontWeight: 600,
            padding: '4px 8px',
            borderRadius: 6,
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            opacity: isLoading ? 0.4 : 1,
          }}
        >
          {isLoading ? t('location.loading') : hasFix ? '↺ Refresh' : t('location.retry')}
        </motion.button>
      </div>

      {/* Content */}
      <div style={{ padding: '10px 14px' }}>
        {isLoading && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[70, 85, 55].map((w, i) => (
              <div key={i} style={{
                height: 12, width: `${w}%`,
                borderRadius: 4,
                background: 'var(--bg-raised)',
                animation: 'pulse 1.5s ease-in-out infinite',
              }} />
            ))}
          </div>
        )}

        {isDenied && !isLoading && (
          <p style={{ fontSize: 12, color: '#f87171' }}>{t('errors.permissionDenied')}</p>
        )}

        {!isLoading && !isDenied && error && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t('location.unavailable')}</p>
            <motion.button
              whileTap={{ scale: 0.93 }}
              onClick={onFetch}
              style={{ fontSize: 12, color: '#01473A', fontWeight: 500, background: 'none', border: 'none', cursor: 'pointer' }}
            >
              {t('location.retry')}
            </motion.button>
          </div>
        )}

        {!isLoading && !error && !hasFix && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t('location.notCaptured')}</p>
            <motion.button
              whileTap={{ scale: 0.93 }}
              onClick={onFetch}
              style={{ fontSize: 12, color: '#01473A', fontWeight: 500, background: 'none', border: 'none', cursor: 'pointer' }}
            >
              {t('location.retry')}
            </motion.button>
          </div>
        )}

        {hasFix && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <GpsRow label={t('location.latitude')}  value={formatCoordinate(latitude!, true)} />
            <GpsRow label={t('location.longitude')} value={formatCoordinate(longitude!, false)} />
            {accuracy !== null && (
              <GpsRow label={t('location.accuracy')} value={`±${Math.round(accuracy)} ${t('location.meters')}`} accent />
            )}
            {timestamp !== null && (
              <GpsRow label={t('location.timestamp')} value={formatTimestamp(timestamp)} />
            )}
          </div>
        )}
      </div>

      {/* Maps link */}
      {mapsLink && (
        <div style={{ borderTop: '1px solid var(--border)', padding: '8px 14px' }}>
          <motion.a
            href={mapsLink}
            target="_blank"
            rel="noopener noreferrer"
            whileTap={{ scale: 0.97 }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              color: '#01473A',
              fontSize: 12,
              fontWeight: 500,
              textDecoration: 'none',
            }}
          >
            <span>📍</span>
            <span>{t('location.openMaps')}</span>
            <span style={{ marginLeft: 'auto', opacity: 0.5, fontSize: 12 }}>↗</span>
          </motion.a>
        </div>
      )}
    </div>
  );
}

function GpsRow({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
      <span style={{
        fontSize: 9,
        color: 'var(--text-muted)',
        textTransform: 'uppercase',
        letterSpacing: '0.12em',
        flexShrink: 0,
        fontWeight: 500,
      }}>
        {label}
      </span>
      <span style={{
        fontSize: 11,
        fontFamily: 'SF Mono, ui-monospace, Menlo, monospace',
        color: accent ? '#74C58F' : 'var(--text-body)',
        textAlign: 'right',
      }}>
        {value}
      </span>
    </div>
  );
}
