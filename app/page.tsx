'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCompass } from './hooks/useCompass';
import { useGeolocation } from './hooks/useGeolocation';
import { useI18n } from './hooks/useI18n';
import { useInstallPrompt } from './hooks/useInstallPrompt';
import { Compass, IOSTapOverlay } from './components/Compass';
import { DirectionCard } from './components/DirectionCard';
import { LocationCard } from './components/LocationCard';
import { CalibrationHelper } from './components/CalibrationHelper';
import { ShareButton, HiddenShareCard } from './components/ShareCard';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { InstallPrompt } from './components/InstallPrompt';
import { getDirectionFromHeading } from './lib/compass';
import { ReportData } from './types';

export default function Home() {
  const compass  = useCompass();
  const location = useGeolocation();
  const { lang, t, switchLanguage } = useI18n();
  const { isInstallable, promptInstall } = useInstallPrompt();

  /* Auto-fetch GPS on mount */
  useEffect(() => { location.fetchLocation(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const reportData: ReportData | null = compass.heading !== null
    ? {
        heading:   compass.heading,
        direction: t(`directions.${getDirectionFromHeading(compass.heading).key}`),
        latitude:  location.latitude,
        longitude: location.longitude,
        accuracy:  location.accuracy,
        timestamp: location.timestamp ?? Date.now(),
        mapsLink:  location.mapsLink,
      }
    : null;

  const showIOSOverlay = compass.permissionState === 'prompt';

  return (
    <div
      className="compass-root safe-top"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100dvh',
        background: 'var(--bg)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* ══ iOS tap-to-start overlay ══ */}
      <AnimatePresence>
        {showIOSOverlay && (
          <IOSTapOverlay onTap={compass.requestPermission} t={t} />
        )}
      </AnimatePresence>

      {/* ══ HEADER ══ */}
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 18px 10px',
          flexShrink: 0,
          borderBottom: '1px solid var(--border)',
        }}
      >
        {/* Logo + brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Logo placeholder — replace with <Image> when you have the asset */}
          <div style={{
            width: 34,
            height: 34,
            borderRadius: 9,
            background: '#01473A',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 18,
            flexShrink: 0,
          }}>
            🧭
          </div>
          <div style={{ lineHeight: 1.1 }}>
            <div style={{
              fontSize: 12,
              fontWeight: 700,
              color: 'var(--text-hero)',
              letterSpacing: '0.01em',
            }}>
              Compass By Agamana
            </div>
            <div style={{
              fontSize: 10,
              color: '#74C58F',
              fontWeight: 500,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}>
              {t('tagline')}
            </div>
          </div>
        </div>

        <LanguageSwitcher current={lang} onChange={switchLanguage} />
      </motion.header>

      {/* ══ SCROLLABLE BODY ══ */}
      <div
        className="scroll-container"
        style={{ flex: 1, overflowY: 'auto' }}
      >
        {/* ── Compass disc ── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.05 }}
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            paddingTop: 28,
            paddingBottom: 20,
          }}
        >
          <Compass
            heading={compass.heading}
            permissionState={compass.permissionState}
            isAvailable={compass.isAvailable}
            onRequestPermission={compass.requestPermission}
            t={t}
          />
        </motion.div>

        {/* ── Direction display (261° W) ── */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.12 }}
          style={{
            display: 'flex',
            justifyContent: 'center',
            paddingBottom: 24,
          }}
        >
          <DirectionCard heading={compass.heading} t={t} />
        </motion.div>

        {/* ── Calibration banner ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          style={{ paddingLeft: 16, paddingRight: 16 }}
        >
          <CalibrationHelper
            visible={compass.isCalibrating}
            message={t('compassSection.calibrate')}
          />
        </motion.div>

        {/* ── Divider ── */}
        <div style={{
          height: 1,
          background: 'var(--border)',
          marginLeft: 16,
          marginRight: 16,
          marginBottom: 14,
        }} />

        {/* ── GPS Card ── */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.18 }}
          style={{ paddingLeft: 16, paddingRight: 16, marginBottom: 12 }}
        >
          <LocationCard location={location} onFetch={location.fetchLocation} t={t} />
        </motion.div>

        {/* ── Share / PDF ── */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.22 }}
          style={{ paddingLeft: 16, paddingRight: 16, paddingBottom: 24 }}
          className="safe-bottom"
        >
          <ShareButton data={reportData} t={t} />
        </motion.div>
      </div>

      {/* Hidden card for html2canvas capture */}
      <HiddenShareCard data={reportData} t={t} />

      {/* PWA install prompt */}
      {isInstallable && <InstallPrompt onInstall={promptInstall} t={t} />}
    </div>
  );
}
