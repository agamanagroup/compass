'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { CompassState } from '../types';
import {
  smoothHeading,
  resetSmoothing,
  isHeadingUnstable,
  requiresOrientationPermission,
  requestOrientationPermission,
} from '../lib/compass';

export function useCompass() {
  const [state, setState] = useState<CompassState>({
    heading: null,
    accuracy: null,
    isAvailable: true,
    permissionState: 'unknown',
    isCalibrating: false,
    error: null,
  });

  const listenersRef = useRef<boolean>(false);
  const calibrationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleOrientation = useCallback((event: DeviceOrientationEvent) => {
    let raw: number | null = null;

    // Try webkitCompassHeading first (iOS)
    const iosEvent = event as DeviceOrientationEvent & { webkitCompassHeading?: number; webkitCompassAccuracy?: number };
    if (typeof iosEvent.webkitCompassHeading === 'number') {
      raw = iosEvent.webkitCompassHeading;
    } else if (event.alpha !== null) {
      // Android: convert alpha to compass heading
      raw = 360 - event.alpha;
    }

    if (raw === null) {
      setState((prev) => ({ ...prev, isAvailable: false }));
      return;
    }

    const smoothed = smoothHeading(raw);
    const unstable = isHeadingUnstable(raw);

    // Show calibration for 5s when unstable
    if (unstable) {
      if (calibrationTimerRef.current) clearTimeout(calibrationTimerRef.current);
      calibrationTimerRef.current = setTimeout(() => {
        setState((prev) => ({ ...prev, isCalibrating: false }));
      }, 5000);
    }

    setState((prev) => ({
      ...prev,
      heading: smoothed,
      accuracy: typeof iosEvent.webkitCompassAccuracy === 'number' ? iosEvent.webkitCompassAccuracy : null,
      isAvailable: true,
      permissionState: 'granted',
      isCalibrating: unstable,
      error: null,
    }));
  }, []);

  const startListening = useCallback(() => {
    if (listenersRef.current) return;
    if (typeof DeviceOrientationEvent === 'undefined') {
      setState((prev) => ({ ...prev, isAvailable: false, error: 'SENSOR_UNAVAILABLE' }));
      return;
    }
    window.addEventListener('deviceorientationabsolute', handleOrientation as EventListener, true);
    window.addEventListener('deviceorientation', handleOrientation as EventListener, true);
    listenersRef.current = true;
  }, [handleOrientation]);

  const stopListening = useCallback(() => {
    window.removeEventListener('deviceorientationabsolute', handleOrientation as EventListener, true);
    window.removeEventListener('deviceorientation', handleOrientation as EventListener, true);
    listenersRef.current = false;
    resetSmoothing();
  }, [handleOrientation]);

  const requestPermission = useCallback(async () => {
    setState((prev) => ({ ...prev, error: null }));

    if (requiresOrientationPermission()) {
      const granted = await requestOrientationPermission();
      if (granted) {
        setState((prev) => ({ ...prev, permissionState: 'granted' }));
        startListening();
      } else {
        setState((prev) => ({
          ...prev,
          permissionState: 'denied',
          error: 'PERMISSION_DENIED',
          isAvailable: false,
        }));
      }
    } else {
      setState((prev) => ({ ...prev, permissionState: 'granted' }));
      startListening();
    }
  }, [startListening]);

  useEffect(() => {
    if (!requiresOrientationPermission()) {
      setState((prev) => ({ ...prev, permissionState: 'granted' }));
      startListening();
    } else {
      setState((prev) => ({ ...prev, permissionState: 'prompt' }));
    }
    return () => {
      stopListening();
      if (calibrationTimerRef.current) clearTimeout(calibrationTimerRef.current);
    };
  }, [startListening, stopListening]);

  return { ...state, requestPermission };
}
