'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useCompass } from './hooks/useCompass';
import { useGeolocation } from './hooks/useGeolocation';
import { useI18n } from './hooks/useI18n';
import { useInstallPrompt } from './hooks/useInstallPrompt';
import { Compass } from './components/Compass';
import { DirectionCard } from './components/DirectionCard';
import { LocationCard } from './components/LocationCard';
import { CalibrationHelper } from './components/CalibrationHelper';
import { ShareButton, HiddenShareCard } from './components/ShareCard';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { InstallPrompt } from './components/InstallPrompt';
import { getDirectionFromHeading } from './lib/compass';
import { ReportData } from './types';

export default function Home() {
  const compass = useCompass();
  const location = useGeolocation();
  const { lang, t, switchLanguage } = useI18n();
  const { isInstallable, promptInstall } = useInstallPrompt();

  // Auto-fetch GPS on mount
  useEffect(() => {
    location.fetchLocation();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const reportData: ReportData | null = compass.heading !== null
    ? {
        heading: compass.heading,
        direction: t(`directions.${getDirectionFromHeading(compass.heading).key}`),
        latitude: location.latitude,
        longitude: location.longitude,
        accuracy: location.accuracy,
        timestamp: location.timestamp ?? Date.now(),
        mapsLink: location.mapsLink,
      }
    : null;

  return (
    <div className="compass-root flex flex-col h-full bg-[#0e0e10] safe-top">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center justify-between px-5 pt-4 pb-3 flex-shrink-0"
      >
        <div>
          <h1 className="text-[#f5f2eb] font-bold text-lg tracking-tight leading-none">
            {t('appName')}
          </h1>
          <p className="text-[#4a6f50] text-[10px] uppercase tracking-[0.18em] mt-0.5">
            {t('tagline')}
          </p>
        </div>
        <LanguageSwitcher current={lang} onChange={switchLanguage} />
      </motion.header>

      {/* Divider */}
      <div className="h-px bg-[#1e1e22] mx-5 flex-shrink-0" />

      {/* Scrollable content */}
      <div className="scroll-container flex-1">
        {/* Compass */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex items-center justify-center pt-6 pb-4"
        >
          <Compass
            heading={compass.heading}
            permissionState={compass.permissionState}
            isAvailable={compass.isAvailable}
            onRequestPermission={compass.requestPermission}
            t={t}
          />
        </motion.div>

        {/* Direction reading */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="mx-5 mb-3 rounded-2xl bg-[#141416] border border-[#242428]"
        >
          <DirectionCard heading={compass.heading} t={t} />
        </motion.div>

        {/* Calibration helper */}
        <CalibrationHelper
          visible={compass.isCalibrating}
          message={t('compassSection.calibrate')}
        />

        {/* GPS location */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          <LocationCard location={location} onFetch={location.fetchLocation} t={t} />
        </motion.div>

        {/* Share button */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
        >
          <ShareButton data={reportData} t={t} />
        </motion.div>

        {/* Spacer for safe-bottom */}
        <div className="h-4 safe-bottom" />
      </div>

      {/* Hidden share card for html2canvas */}
      <HiddenShareCard data={reportData} t={t} />

      {/* Install prompt */}
      {isInstallable && <InstallPrompt onInstall={promptInstall} t={t} />}
    </div>
  );
}
