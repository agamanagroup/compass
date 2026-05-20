'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ReportData } from '../../types';
import { formatTimestamp, formatCoordinate } from '../../lib/geolocation';
import { generatePDFReport } from '../../lib/pdf';
import { buildShareText, shareReport } from '../../lib/share';

interface Props { data: ReportData | null; t: (key: string) => string; }

/* ── Hidden card rendered off-screen for screenshot capture ── */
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
            <span style={{ color: '#fff', fontWeight: 700, fontSize: 14 }}>{t('appName')}</span>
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
            <SRow label="Lat"  value={formatCoordinate(data.latitude,  true)} />
            <SRow label="Lng"  value={formatCoordinate(data.longitude!, false)} />
          </>}
          {data.accuracy !== null && <SRow label="Acc"  value={`±${Math.round(data.accuracy)}m`} />}
          <SRow label="Time" value={formatTimestamp(data.timestamp)} />
        </div>
        <div style={{ padding: '8px 18px', background: '#030303', borderTop: '1px solid #111', textAlign: 'center' }}>
          <span style={{ color: '#333', fontSize: 9 }}>{t('share.footer')}</span>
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

/* ── Share + PDF buttons ── */
export function ShareButton({ data, t }: Props) {
  const [sharing, setSharing] = useState(false);
  const [pdfdling, setPdfdling] = useState(false);

  const handleWhatsApp = async () => {
    if (!data) return;
    setSharing(true);
    try {
      const text = buildShareText(data, t('share.footer'), t);
      await shareReport(text);
    } finally {
      setSharing(false);
    }
  };

  const handlePDF = async () => {
    if (!data) return;
    setPdfdling(true);
    try { await generatePDFReport(data, t('share.footer')); }
    catch { alert(t('errors.reportFailed')); }
    finally { setPdfdling(false); }
  };

  const ready = !!data;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* WhatsApp share button */}
      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={handleWhatsApp}
        disabled={!ready || sharing}
        style={{
          width: '100%',
          padding: '16px 0',
          borderRadius: 14,
          background: ready ? '#25D366' : 'var(--bg-card)',
          color: ready ? '#fff' : 'var(--text-muted)',
          fontWeight: 600,
          fontSize: 15,
          letterSpacing: '0.01em',
          border: 'none',
          cursor: ready ? 'pointer' : 'not-allowed',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          boxShadow: ready ? '0 4px 20px rgba(37,211,102,0.28)' : 'none',
          transition: 'box-shadow 0.2s, background 0.2s',
        }}
      >
        <AnimatePresence mode="wait">
          {sharing ? (
            <motion.span key="spin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ display: 'flex', alignItems: 'center', gap: 8 }}
            >
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                style={{
                  display: 'inline-block', width: 16, height: 16,
                  border: '2px solid rgba(255,255,255,0.3)',
                  borderTopColor: '#fff', borderRadius: '50%',
                }}
              />
              {t('share.generating')}
            </motion.span>
          ) : (
            <motion.span key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ display: 'flex', alignItems: 'center', gap: 8 }}
            >
              {/* WhatsApp SVG icon */}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              {t('share.whatsapp')}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      {/* PDF download */}
      {ready && (
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handlePDF}
          disabled={pdfdling}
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
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
        >
          {pdfdling ? t('share.generating') : `↓ ${t('share.download')}`}
        </motion.button>
      )}
    </div>
  );
}
