'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCompass } from './hooks/useCompass';
import { useGeolocation } from './hooks/useGeolocation';
import { useI18n } from './hooks/useI18n';
import { useInstallPrompt } from './hooks/useInstallPrompt';
import { useTheme } from './hooks/useTheme';
import { Compass, IOSTapOverlay } from './components/Compass';
import { DirectionCard } from './components/DirectionCard';
import { LocationCard } from './components/LocationCard';
import { CalibrationHelper } from './components/CalibrationHelper';
import { ShareButton, HiddenShareCard } from './components/ShareCard';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { ThemeToggle } from './components/ThemeToggle';
import { InstallPrompt } from './components/InstallPrompt';
import { getDirectionFromHeading } from './lib/compass';
import { ReportData } from './types';
import Image from 'next/image';

export default function Home() {
  const compass  = useCompass();
  const location = useGeolocation();   // now real-time watchPosition
  const { lang, t, switchLanguage } = useI18n();
  const { isInstallable, promptInstall } = useInstallPrompt();
  const { mode: themeMode, setTheme } = useTheme();

  // Remove auto-fetch call — useGeolocation now starts automatically
  useEffect(() => {}, []);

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
          padding: '12px 16px 10px',
          flexShrink: 0,
          borderBottom: '0.5px solid var(--border)',
          gap: 8,
        }}
      >
        {/* Agamana logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Image
              src="/Agamana_Lockup_Green.png"
              alt="Agamana"
              width={44}
              height={40}
              style={{ objectFit: 'contain', flexShrink: 0 }}
              priority
            />
          <span style={{
            fontSize: 14,
            fontWeight: 700,
            color: 'var(--text-hero)',
            letterSpacing: '-0.01em',
            whiteSpace: 'nowrap',
          }}>
            Compass By Agamana
          </span>
        </div>

        {/* Right controls: theme + language */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          <ThemeToggle mode={themeMode} onChange={setTheme} />
          <LanguageSwitcher current={lang} onChange={switchLanguage} />
        </div>
      </motion.header>

      {/* ══ SCROLLABLE BODY ══ */}
      <div className="scroll-container" style={{ flex: 1, overflowY: 'auto' }}>

        {/* Compass disc */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.05 }}
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            paddingTop: 24,
            paddingBottom: 16,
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

        {/* Direction display */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.12 }}
          style={{ display: 'flex', justifyContent: 'center', paddingBottom: 18 }}
        >
          <DirectionCard heading={compass.heading} t={t} />
        </motion.div>

        {/* Calibration banner */}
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

        {/* Divider */}
        <div style={{
          height: '0.5px',
          background: 'var(--border)',
          margin: '0 16px 14px',
        }} />

        {/* GPS Card — real-time via watchPosition */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.18 }}
          style={{ padding: '0 16px', marginBottom: 12 }}
        >
          <LocationCard location={location} onFetch={location.fetchLocation} t={t} />
        </motion.div>

        {/* Share / PDF */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.22 }}
          style={{ padding: '0 16px 28px' }}
          className="safe-bottom"
        >
          <ShareButton data={reportData} t={t} />
        </motion.div>
      </div>

      {/* Hidden share card for html2canvas */}
      <HiddenShareCard data={reportData} t={t} />

      {/* PWA install prompt */}
      {isInstallable && <InstallPrompt onInstall={promptInstall} t={t} />}
    </div>
  );
}
