'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ReportData } from '../../types';
import { formatTimestamp, formatCoordinate } from '../../lib/geolocation';
import { generatePDFReport, generateShareCard } from '../../lib/pdf';
import { buildShareText, shareReport } from '../../lib/share';

interface Props { data: ReportData | null; t: (key: string) => string; }

export function HiddenShareCard({ data, t }: Props) {
  if (!data) return null;
  return (
    <div
      id="share-card"
      style={{
        position: 'fixed', left: -9999, top: 0,
        width: 360,
        background: '#000',
        padding: 24,
        fontFamily: '-apple-system, sans-serif',
      }}
      aria-hidden="true"
    >
      <div style={{ border: '1px solid #1e1e1e', borderRadius: 16, overflow: 'hidden' }}>
        <div style={{ background: '#0d0d0d', padding: '16px 18px', borderBottom: '1px solid #1e1e1e' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: '#01473A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>🧭</div>
            <div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: 14 }}>{t('appName')}</div>
              <div style={{ color: '#4a4a4a', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.12em' }}>{t('tagline')}</div>
            </div>
          </div>
        </div>
        <div style={{ padding: '16px 18px', background: '#080808' }}>
          <div style={{ color: '#555', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 6 }}>Compass Heading</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
            <span style={{ color: '#fff', fontSize: 42, fontWeight: 200 }}>{Math.round(data.heading)}°</span>
            <span style={{ color: '#74C58F', fontSize: 28, fontWeight: 200 }}>{data.direction}</span>
          </div>
        </div>
        <div style={{ padding: '12px 18px', background: '#050505', borderTop: '1px solid #1a1a1a' }}>
          {data.latitude !== null && <>
            <SRow label="Lat" value={formatCoordinate(data.latitude, true)} />
            <SRow label="Lng" value={formatCoordinate(data.longitude!, false)} />
          </>}
          {data.accuracy !== null && <SRow label="Acc" value={`±${Math.round(data.accuracy)}m`} />}
          <SRow label="Time" value={formatTimestamp(data.timestamp)} />
        </div>
        <div style={{ padding: '8px 18px', background: '#030303', borderTop: '1px solid #111', textAlign: 'center' }}>
          <span style={{ color: '#222', fontSize: 9 }}>{t('share.footer')}</span>
        </div>
      </div>
    </div>
  );
}

function SRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
      <span style={{ color: '#333', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{label}</span>
      <span style={{ color: '#666', fontSize: 10, fontFamily: 'monospace' }}>{value}</span>
    </div>
  );
}

export function ShareButton({ data, t }: Props) {
  const [state, setState] = useState<'idle' | 'generating'>('idle');

  const handleShare = async () => {
    if (!data) return;
    setState('generating');
    try {
      const blob = await generateShareCard(data, t('share.footer'));
      const text = buildShareText(data, t('share.footer'), t);
      await shareReport(text, blob);
    } catch {
      const text = buildShareText(data, t('share.footer'), t);
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    } finally {
      setState('idle');
    }
  };

  const handlePDF = async () => {
    if (!data) return;
    setState('generating');
    try { await generatePDFReport(data, t('share.footer')); }
    catch { alert(t('errors.reportFailed')); }
    finally { setState('idle'); }
  };

  const busy = state === 'generating';
  const ready = !!data;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={handleShare}
        disabled={!ready || busy}
        style={{
          width: '100%',
          padding: '16px 0',
          borderRadius: 14,
          background: ready ? '#01473A' : 'var(--bg-card)',
          color: ready ? '#fff' : 'var(--text-muted)',
          fontWeight: 600,
          fontSize: 15,
          letterSpacing: '0.02em',
          border: 'none',
          cursor: ready ? 'pointer' : 'not-allowed',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          boxShadow: ready ? '0 4px 20px rgba(1,71,58,0.3)' : 'none',
          transition: 'box-shadow 0.2s',
        }}
      >
        <AnimatePresence mode="wait">
          {busy ? (
            <motion.span key="spin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ display: 'flex', alignItems: 'center', gap: 8 }}
            >
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                style={{ display: 'inline-block', width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%' }}
              />
              {t('share.generating')}
            </motion.span>
          ) : (
            <motion.span key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              ↑ {t('share.button')}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      {ready && (
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handlePDF}
          disabled={busy}
          style={{
            width: '100%',
            padding: '12px 0',
            borderRadius: 14,
            background: 'transparent',
            color: '#01473A',
            fontWeight: 500,
            fontSize: 14,
            border: '1px solid rgba(1,71,58,0.3)',
            cursor: 'pointer',
          }}
        >
          {t('share.download')}
        </motion.button>
      )}
    </div>
  );
}
