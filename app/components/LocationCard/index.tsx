'use client';

import { motion } from 'framer-motion';
import { LocationState } from '../../types';
import { formatCoordinate, formatTimestamp } from '../../lib/geolocation';

interface Props {
  location: LocationState;
  onFetch: () => void;
  t: (key: string) => string;
}

export function LocationCard({ location, onFetch, t }: Props) {
  const { latitude, longitude, accuracy, timestamp, permissionState, error, mapsLink } = location;

  const isLoading = permissionState === 'loading';
  const hasFix    = latitude !== null && longitude !== null;
  const isDenied  = permissionState === 'denied';

  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '0.5px solid var(--border)',
      borderRadius: 16,
      overflow: 'hidden',
      boxShadow: 'var(--card-shadow)',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '9px 13px',
        borderBottom: '0.5px solid var(--border)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          {/* Live pulse dot */}
          {hasFix ? (
            <div style={{ position: 'relative', width: 8, height: 8 }}>
              <motion.div
                animate={{ scale: [1, 1.8, 1], opacity: [0.6, 0, 0.6] }}
                transition={{ repeat: Infinity, duration: 2 }}
                style={{
                  position: 'absolute', inset: 0,
                  borderRadius: '50%',
                  background: '#74C58F',
                }}
              />
              <div style={{
                position: 'absolute', inset: 1.5,
                borderRadius: '50%',
                background: '#74C58F',
              }} />
            </div>
          ) : (
            <div style={{
              width: 7, height: 7, borderRadius: '50%',
              background: isLoading ? '#f59e0b' : 'var(--tick-minor)',
            }} />
          )}
          <span style={{
            fontSize: 10, color: 'var(--text-muted)',
            textTransform: 'uppercase', letterSpacing: '0.14em', fontWeight: 500,
          }}>
            {t('location.title')}
          </span>
          {hasFix && (
            <span style={{
              fontSize: 9, color: '#74C58F',
              background: 'rgba(116,197,143,0.12)',
              padding: '2px 6px', borderRadius: 4,
              letterSpacing: '0.06em',
            }}>
              LIVE
            </span>
          )}
        </div>

        <motion.button
          whileTap={{ scale: 0.93 }}
          onClick={onFetch}
          disabled={isLoading}
          style={{
            fontSize: 11, color: '#01473A',
            textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600,
            padding: '3px 7px', borderRadius: 5,
            background: 'transparent', border: 'none', cursor: 'pointer',
            opacity: isLoading ? 0.4 : 1,
          }}
        >
          {isLoading ? '…' : '↺'}
        </motion.button>
      </div>

      {/* Content */}
      <div style={{ padding: '10px 13px' }}>
        {isLoading && !hasFix && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            {[72, 88, 55].map((w, i) => (
              <div key={i} style={{
                height: 11, width: `${w}%`, borderRadius: 4,
                background: 'var(--border)',
                animation: 'pulse 1.4s ease-in-out infinite',
              }} />
            ))}
          </div>
        )}

        {isDenied && !isLoading && (
          <p style={{ fontSize: 12, color: '#f87171' }}>{t('errors.permissionDenied')}</p>
        )}

        {!isLoading && !isDenied && error && !hasFix && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t('location.unavailable')}</p>
            <motion.button whileTap={{ scale: 0.93 }} onClick={onFetch}
              style={{ fontSize: 12, color: '#01473A', fontWeight: 500, background: 'none', border: 'none', cursor: 'pointer' }}>
              {t('location.retry')}
            </motion.button>
          </div>
        )}

        {!isLoading && !error && !hasFix && !isDenied && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t('location.notCaptured')}</p>
            <motion.button whileTap={{ scale: 0.93 }} onClick={onFetch}
              style={{ fontSize: 12, color: '#01473A', fontWeight: 500, background: 'none', border: 'none', cursor: 'pointer' }}>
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
        <div style={{ borderTop: '0.5px solid var(--border)', padding: '8px 13px' }}>
          <motion.a
            href={mapsLink}
            target="_blank"
            rel="noopener noreferrer"
            whileTap={{ scale: 0.97 }}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              color: '#01473A', fontSize: 12, fontWeight: 500, textDecoration: 'none',
            }}
          >
            <span>📍</span>
            <span>{t('location.openMaps')}</span>
            <span style={{ marginLeft: 'auto', opacity: 0.45, fontSize: 11 }}>↗</span>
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
        fontSize: 9, color: 'var(--text-muted)',
        textTransform: 'uppercase', letterSpacing: '0.12em',
        flexShrink: 0, fontWeight: 500,
      }}>
        {label}
      </span>
      <motion.span
        key={value}
        initial={{ opacity: 0.6 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        style={{
          fontSize: 11,
          fontFamily: 'SF Mono, ui-monospace, Menlo, monospace',
          color: accent ? '#74C58F' : 'var(--text-body)',
          textAlign: 'right',
        }}
      >
        {value}
      </motion.span>
    </div>
  );
}
