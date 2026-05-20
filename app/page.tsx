'use client';

import { useEffect, useState, useCallback } from 'react';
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
import { SplashScreen } from './components/SplashScreen';
import { getDirectionFromHeading } from './lib/compass';
import { ReportData } from './types';
import Image from 'next/image';

export default function Home() {
  const [splashDone, setSplashDone] = useState(false);

  const compass  = useCompass();
  const location = useGeolocation();
  const { lang, t, switchLanguage } = useI18n();
  const { isInstallable, promptInstall } = useInstallPrompt();
  const { mode: themeMode, setTheme } = useTheme();

  const handleSplashDone = useCallback(() => setSplashDone(true), []);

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
    <>
      {/* ══ SPLASH ══ */}
      <AnimatePresence>
        {!splashDone && (
          <SplashScreen theme={themeMode} onDone={handleSplashDone} />
        )}
      </AnimatePresence>

      {/* ══ MAIN APP ══ */}
      <motion.div
        className="compass-root safe-top"
        initial={false}
        animate={{ opacity: splashDone ? 1 : 0 }}
        transition={{ duration: 0.4 }}
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: '100dvh',
          background: 'var(--bg)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* iOS tap overlay */}
        <AnimatePresence>
          {showIOSOverlay && (
            <IOSTapOverlay onTap={compass.requestPermission} t={t} />
          )}
        </AnimatePresence>

        {/* ══ HEADER — 2 rows ══ */}
        <motion.header
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: splashDone ? 1 : 0, y: splashDone ? 0 : -8 }}
          transition={{ duration: 0.35, delay: 0.1 }}
          style={{
            display: 'flex',
            flexDirection: 'column',
            padding: '10px 16px 8px',
            flexShrink: 0,
            borderBottom: '0.5px solid var(--border)',
            gap: 7,
          }}
        >
          {/* Row 1 — Logo + brand name */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Image
              src="/Agamana_Lockup_Green.png"
              alt="Agamana"
              width={38}
              height={34}
              style={{ objectFit: 'contain', flexShrink: 0 }}
              priority
            />
            <span style={{
              fontSize: 15,
              fontWeight: 700,
              color: 'var(--text-hero)',
              letterSpacing: '-0.01em',
            }}>
              Compass By Agamana
            </span>
          </div>

          {/* Row 2 — Language + Light/Dark toggle */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <LanguageSwitcher current={lang} onChange={switchLanguage} />
            <ThemeToggle mode={themeMode} onChange={setTheme} />
          </div>
        </motion.header>

        {/* ══ SCROLLABLE BODY ══ */}
        <div className="scroll-container" style={{ flex: 1, overflowY: 'auto' }}>

          {/* Compass disc */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: splashDone ? 1 : 0, scale: splashDone ? 1 : 0.97 }}
            transition={{ duration: 0.45, delay: 0.15 }}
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
            animate={{ opacity: splashDone ? 1 : 0, y: splashDone ? 0 : 8 }}
            transition={{ duration: 0.35, delay: 0.2 }}
            style={{ display: 'flex', justifyContent: 'center', paddingBottom: 18 }}
          >
            <DirectionCard heading={compass.heading} t={t} />
          </motion.div>

          {/* Calibration banner */}
          <div style={{ paddingLeft: 16, paddingRight: 16 }}>
            <CalibrationHelper
              visible={compass.isCalibrating}
              message={t('compassSection.calibrate')}
            />
          </div>

          {/* Divider */}
          <div style={{
            height: '0.5px',
            background: 'var(--border)',
            margin: '0 16px 14px',
          }} />

          {/* GPS Card */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: splashDone ? 1 : 0, y: splashDone ? 0 : 8 }}
            transition={{ duration: 0.35, delay: 0.25 }}
            style={{ padding: '0 16px', marginBottom: 12 }}
          >
            <LocationCard location={location} onFetch={location.fetchLocation} t={t} />
          </motion.div>

          {/* Share / PDF */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: splashDone ? 1 : 0, y: splashDone ? 0 : 8 }}
            transition={{ duration: 0.35, delay: 0.3 }}
            style={{ padding: '0 16px 28px' }}
            className="safe-bottom"
          >
            <ShareButton data={reportData} t={t} />
          </motion.div>
        </div>

        {/* Hidden share card */}
        <HiddenShareCard data={reportData} t={t} />

        {/* PWA install prompt */}
        {isInstallable && <InstallPrompt onInstall={promptInstall} t={t} />}
      </motion.div>
    </>
  );
}
