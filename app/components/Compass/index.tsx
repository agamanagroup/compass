'use client';

import { motion, useSpring, useTransform } from 'framer-motion';
import { useEffect } from 'react';

interface CompassProps {
  heading: number | null;
  permissionState: string;
  isAvailable: boolean;
  onRequestPermission: () => void;
  t: (key: string) => string;
}

const SIZE = 300;
const CX   = SIZE / 2;
const CY   = SIZE / 2;

/** All 72 tick marks (every 5°) rendered on the rotating disc */
function CompassTicks() {
  const ticks: React.ReactNode[] = [];

  for (let i = 0; i < 72; i++) {
    const deg   = i * 5;
    const isMaj = deg % 90 === 0;          // N/E/S/W positions
    const isMed = deg % 30 === 0 && !isMaj; // 30° labels
    const isLow = deg % 10 === 0 && !isMaj && !isMed;

    const outerR = CX - 4;
    const len    = isMaj ? 18 : isMed ? 13 : isLow ? 8 : 5;
    const innerR = outerR - len;
    const rad    = (deg - 90) * (Math.PI / 180);
    const x1     = CX + outerR * Math.cos(rad);
    const y1     = CY + outerR * Math.sin(rad);
    const x2     = CX + innerR * Math.cos(rad);
    const y2     = CY + innerR * Math.sin(rad);
    const strokeW = isMaj ? 1.8 : isMed ? 1.2 : 0.8;

    ticks.push(
      <line
        key={deg}
        x1={x1} y1={y1} x2={x2} y2={y2}
        strokeWidth={strokeW}
        stroke={isMaj ? 'var(--tick-major)' : isMed ? 'var(--tick-medium)' : 'var(--tick-minor)'}
      />
    );
  }
  return <>{ticks}</>;
}

/** Degree labels at every 30° on the rotating disc */
function CompassLabels() {
  const labels: React.ReactNode[] = [];
  const LABEL_R = CX - 30;

  for (let deg = 0; deg < 360; deg += 30) {
    const isCardinal = deg % 90 === 0;
    if (isCardinal) continue; // Cardinals rendered separately below

    const rad  = (deg - 90) * (Math.PI / 180);
    const x    = CX + LABEL_R * Math.cos(rad);
    const y    = CY + LABEL_R * Math.sin(rad);
    const size = 10;

    labels.push(
      <text
        key={deg}
        x={x} y={y}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={size}
        fontWeight="400"
        fontFamily="-apple-system, Helvetica Neue, sans-serif"
        fill="var(--tick-medium)"
        style={{ userSelect: 'none' }}
      >
        {deg}
      </text>
    );
  }
  return <>{labels}</>;
}

/** Cardinal letters N / E / S / W on the rotating disc */
function Cardinals() {
  const CARD_R = CX - 30;
  const cards = [
    { label: 'N', deg: 0,   color: '#E8444A' },
    { label: 'E', deg: 90,  color: 'var(--tick-major)' },
    { label: 'S', deg: 180, color: 'var(--tick-major)' },
    { label: 'W', deg: 270, color: 'var(--tick-major)' },
  ];

  return (
    <>
      {cards.map(({ label, deg, color }) => {
        const rad = (deg - 90) * (Math.PI / 180);
        const x   = CX + CARD_R * Math.cos(rad);
        const y   = CY + CARD_R * Math.sin(rad);
        return (
          <text
            key={label}
            x={x} y={y}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={16}
            fontWeight="600"
            fontFamily="-apple-system, Helvetica Neue, sans-serif"
            fill={color}
            style={{ userSelect: 'none' }}
          >
            {label}
          </text>
        );
      })}
    </>
  );
}

export function Compass({
  heading,
  permissionState,
  isAvailable,
  onRequestPermission,
  t,
}: CompassProps) {
  const spring  = useSpring(0, { stiffness: 90, damping: 22, mass: 0.4 });
  const rotate  = useTransform(spring, v => `rotate(${-v}deg)`);

  useEffect(() => {
    if (heading !== null) spring.set(heading);
  }, [heading, spring]);

  /* ── Sensor unavailable ── */
  if (!isAvailable) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 h-[300px]">
        <span className="text-5xl opacity-20">🧭</span>
        <p className="text-[var(--text-muted)] text-sm text-center px-8">
          {t('compassSection.notAvailable')}
        </p>
      </div>
    );
  }

  /* ── Permission denied ── */
  if (permissionState === 'denied') {
    return (
      <div className="flex flex-col items-center justify-center gap-4 h-[300px]">
        <span className="text-5xl opacity-20">🚫</span>
        <p className="text-red-400/70 text-sm text-center px-8">
          {t('errors.permissionDenied')}
        </p>
      </div>
    );
  }

  /* ── Loading (before first reading) ── */
  const showSkeleton = heading === null && permissionState === 'granted';

  return (
    <div className="relative flex items-center justify-center" style={{ width: SIZE, height: SIZE }}>

      {/* ── Outer bezel ring ── */}
      <svg
        width={SIZE} height={SIZE}
        className="absolute inset-0"
        overflow="visible"
      >
        {/* Outer circle border */}
        <circle cx={CX} cy={CY} r={CX - 2}
          fill="none"
          stroke="var(--border)"
          strokeWidth={1}
        />
      </svg>

      {/* ── Rotating disc ── */}
      <motion.div
        className="compass-disc absolute inset-0"
        style={{ transform: rotate as unknown as string }}
      >
        <svg width={SIZE} height={SIZE} overflow="visible">
          {/* Disc background */}
          <circle cx={CX} cy={CY} r={CX - 2} fill="var(--disc-bg)" />

          {/* Tick marks */}
          <CompassTicks />

          {/* Degree labels */}
          <CompassLabels />

          {/* Cardinal letters */}
          <Cardinals />
        </svg>
      </motion.div>

      {/* ── Fixed crosshair (does not rotate) ── */}
      <svg width={SIZE} height={SIZE} className="absolute inset-0 pointer-events-none">
        {/* Horizontal line */}
        <line
          x1={CX - 90} y1={CY} x2={CX + 90} y2={CY}
          stroke="var(--crosshair)" strokeWidth={1}
        />
        {/* Vertical line */}
        <line
          x1={CX} y1={CY - 90} x2={CX} y2={CY + 90}
          stroke="var(--crosshair)" strokeWidth={1}
        />
        {/* Center dot */}
        <circle cx={CX} cy={CY} r={4}
          fill="var(--text-muted)" fillOpacity={0.4}
        />
        <circle cx={CX} cy={CY} r={2}
          fill="var(--bg)"
        />
      </svg>

      {/* ── Fixed top indicator ── */}
      <div
        className="absolute pointer-events-none"
        style={{ top: 0, left: '50%', transform: 'translateX(-50%)' }}
      >
        <div style={{
          width: 2,
          height: 22,
          background: 'var(--text-hero)',
          borderRadius: 1,
        }} />
      </div>

      {/* ── Fixed right-side red North triangle ── */}
      <div
        className="absolute pointer-events-none flex items-center gap-1"
        style={{ right: -2, top: '50%', transform: 'translateY(-50%)' }}
      >
        <div style={{
          width: 0, height: 0,
          borderTop:    '7px solid transparent',
          borderBottom: '7px solid transparent',
          borderRight:  '13px solid #E8444A',
        }} />
        <span style={{
          fontSize: 11,
          fontWeight: 500,
          color: '#E8444A',
          fontFamily: '-apple-system, sans-serif',
          lineHeight: 1,
          minWidth: 16,
        }}>0</span>
      </div>

      {/* ── Skeleton pulse while acquiring ── */}
      {showSkeleton && (
        <div className="absolute inset-0 rounded-full flex items-center justify-center">
          <motion.div
            animate={{ opacity: [0.3, 0.7, 0.3] }}
            transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
            className="text-[var(--text-muted)] text-xs tracking-widest uppercase"
          >
            {t('compassSection.loading')}
          </motion.div>
        </div>
      )}
    </div>
  );
}

/** Full-screen iOS tap overlay — required by Safari security model */
export function IOSTapOverlay({
  onTap,
  t,
}: {
  onTap: () => void;
  t: (key: string) => string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onTap}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-6 cursor-pointer"
      style={{ background: 'var(--overlay-bg)', backdropFilter: 'blur(12px)' }}
    >
      {/* Animated compass icon */}
      <motion.div
        animate={{ rotate: [0, 15, -10, 8, -5, 0] }}
        transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
        style={{ fontSize: 64 }}
      >
        🧭
      </motion.div>

      <div className="text-center px-10">
        <p style={{ color: 'var(--text-hero)', fontWeight: 700, fontSize: 20, marginBottom: 8 }}>
          {t('appName')}
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.5 }}>
          {t('compassSection.tapToStart')}
        </p>
      </div>

      <motion.div
        animate={{ scale: [1, 1.04, 1], opacity: [0.8, 1, 0.8] }}
        transition={{ repeat: Infinity, duration: 1.8 }}
        style={{
          background: '#01473A',
          color: '#fff',
          borderRadius: 50,
          padding: '14px 36px',
          fontWeight: 600,
          fontSize: 16,
          letterSpacing: '0.02em',
        }}
      >
        {t('compassSection.tapAnywhere')}
      </motion.div>
    </motion.div>
  );
}
