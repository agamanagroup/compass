'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ReportData } from '../../types';
import { formatTimestamp, formatCoordinate } from '../../lib/geolocation';
import { generatePDFReport, generateShareCard } from '../../lib/pdf';
import { buildShareText, shareReport } from '../../lib/share';

interface ShareCardProps {
  data: ReportData | null;
  t: (key: string) => string;
}

export function HiddenShareCard({ data, t }: ShareCardProps) {
  if (!data) return null;
  return (
    <div
      id="share-card"
      className="fixed -left-[9999px] top-0 w-[360px] bg-[#121214] p-6 font-sans"
      aria-hidden="true"
    >
      <div className="border border-[#2a2a2e] rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-[#1a1a1e] px-5 py-4 border-b border-[#242428]">
          <div className="flex items-center gap-2 mb-0.5">
            <div className="w-5 h-5 rounded bg-[#4a6f50] flex items-center justify-center text-xs">🧭</div>
            <span className="text-[#f5f2eb] font-bold text-sm">{t('appName')}</span>
          </div>
          <p className="text-[#6b7b6e] text-[10px] uppercase tracking-widest">{t('tagline')}</p>
        </div>
        {/* Direction */}
        <div className="px-5 py-5 bg-[#141416]">
          <p className="text-[#6b7b6e] text-[9px] uppercase tracking-widest mb-1">{t('compassSection.facing')}</p>
          <div className="flex items-baseline gap-3">
            <span className="text-[#f5f2eb] text-3xl font-bold">{data.direction}</span>
            <span className="text-[#4a6f50] text-xl font-light">{Math.round(data.heading)}°</span>
          </div>
        </div>
        {/* GPS */}
        <div className="px-5 py-4 bg-[#121214] border-t border-[#1e1e22] space-y-2">
          {data.latitude !== null && (
            <>
              <GpsRow label="Lat" value={formatCoordinate(data.latitude, true)} />
              <GpsRow label="Lng" value={formatCoordinate(data.longitude!, false)} />
            </>
          )}
          {data.accuracy !== null && (
            <GpsRow label="Acc" value={`±${Math.round(data.accuracy)}m`} />
          )}
          <GpsRow label="Time" value={formatTimestamp(data.timestamp)} />
        </div>
        {/* Footer */}
        <div className="px-5 py-3 bg-[#0e0e10] border-t border-[#1e1e22]">
          <p className="text-[#3a4a3d] text-[9px] text-center">{t('share.footer')}</p>
        </div>
      </div>
    </div>
  );
}

function GpsRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[#4a5a4d] text-[9px] uppercase tracking-widest w-6">{label}</span>
      <span className="text-[#8a9a8e] text-[10px] font-mono">{value}</span>
    </div>
  );
}

interface ShareButtonProps {
  data: ReportData | null;
  t: (key: string) => string;
}

export function ShareButton({ data, t }: ShareButtonProps) {
  const [state, setState] = useState<'idle' | 'generating' | 'options'>('idle');

  const handleShare = async () => {
    if (!data) return;
    setState('generating');
    try {
      const cardBlob = await generateShareCard(data, t('share.footer'));
      const text = buildShareText(data, t('share.footer'), t);
      await shareReport(text, cardBlob);
    } catch {
      // fallback
      const text = buildShareText(data, t('share.footer'), t);
      const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    } finally {
      setState('idle');
    }
  };

  const handleDownloadPDF = async () => {
    if (!data) return;
    setState('generating');
    try {
      await generatePDFReport(data, t('share.footer'));
    } catch {
      alert(t('errors.reportFailed'));
    } finally {
      setState('idle');
    }
  };

  return (
    <div className="px-5 pb-6 space-y-3">
      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={handleShare}
        disabled={!data || state === 'generating'}
        className={`w-full py-4 rounded-2xl font-semibold text-base tracking-wide transition-all ${
          data
            ? 'bg-[#4a6f50] text-[#f5f2eb] shadow-lg shadow-[#4a6f50]/20 active:shadow-none'
            : 'bg-[#1e1e22] text-[#4a5a4d] cursor-not-allowed'
        }`}
      >
        <AnimatePresence mode="wait">
          {state === 'generating' ? (
            <motion.span
              key="gen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center gap-2"
            >
              <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }} className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full" />
              {t('share.generating')}
            </motion.span>
          ) : (
            <motion.span
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center gap-2"
            >
              <span>↑</span> {t('share.button')}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      {data && (
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleDownloadPDF}
          disabled={state === 'generating'}
          className="w-full py-3 rounded-2xl text-sm text-[#4a6f50] border border-[#242428] font-medium tracking-wide"
        >
          {t('share.download')}
        </motion.button>
      )}
    </div>
  );
}
