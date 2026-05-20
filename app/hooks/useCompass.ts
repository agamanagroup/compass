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

  const listenersRef    = useRef(false);
  const calibTimerRef   = useRef<ReturnType<typeof setTimeout> | null>(null);
  const gotReadingRef   = useRef(false);

  const handleOrientation = useCallback((event: DeviceOrientationEvent) => {
    let raw: number | null = null;
    const iosEv = event as DeviceOrientationEvent & {
      webkitCompassHeading?: number;
      webkitCompassAccuracy?: number;
    };

    if (typeof iosEv.webkitCompassHeading === 'number') {
      raw = iosEv.webkitCompassHeading;
    } else if (event.alpha !== null) {
      raw = 360 - event.alpha;
    }

    if (raw === null) {
      if (!gotReadingRef.current) {
        setState(p => ({ ...p, isAvailable: false, error: 'SENSOR_UNAVAILABLE' }));
      }
      return;
    }

    gotReadingRef.current = true;
    const smoothed  = smoothHeading(raw);
    const unstable  = isHeadingUnstable(raw);

    if (unstable) {
      if (calibTimerRef.current) clearTimeout(calibTimerRef.current);
      calibTimerRef.current = setTimeout(() => {
        setState(p => ({ ...p, isCalibrating: false }));
      }, 5000);
    }

    setState(p => ({
      ...p,
      heading: smoothed,
      accuracy: typeof iosEv.webkitCompassAccuracy === 'number' ? iosEv.webkitCompassAccuracy : null,
      isAvailable: true,
      permissionState: 'granted',
      isCalibrating: unstable,
      error: null,
    }));
  }, []);

  const startListening = useCallback(() => {
    if (listenersRef.current) return;
    if (typeof DeviceOrientationEvent === 'undefined') {
      setState(p => ({ ...p, isAvailable: false, error: 'SENSOR_UNAVAILABLE' }));
      return;
    }
    window.addEventListener('deviceorientationabsolute', handleOrientation as EventListener, true);
    window.addEventListener('deviceorientation',         handleOrientation as EventListener, true);
    listenersRef.current = true;
  }, [handleOrientation]);

  const stopListening = useCallback(() => {
    window.removeEventListener('deviceorientationabsolute', handleOrientation as EventListener, true);
    window.removeEventListener('deviceorientation',         handleOrientation as EventListener, true);
    listenersRef.current = false;
    resetSmoothing();
  }, [handleOrientation]);

  /** Called once from an iOS tap overlay (user gesture required) */
  const requestPermission = useCallback(async () => {
    setState(p => ({ ...p, error: null }));
    if (requiresOrientationPermission()) {
      const granted = await requestOrientationPermission();
      if (granted) {
        setState(p => ({ ...p, permissionState: 'granted' }));
        startListening();
      } else {
        setState(p => ({
          ...p,
          permissionState: 'denied',
          error: 'PERMISSION_DENIED',
          isAvailable: false,
        }));
      }
    } else {
      setState(p => ({ ...p, permissionState: 'granted' }));
      startListening();
    }
  }, [startListening]);

  useEffect(() => {
    if (!requiresOrientationPermission()) {
      // Android / non-iOS: start immediately, no gesture needed
      setState(p => ({ ...p, permissionState: 'granted' }));
      startListening();
    } else {
      // iOS: need user tap → show overlay
      setState(p => ({ ...p, permissionState: 'prompt' }));
    }
    return () => {
      stopListening();
      if (calibTimerRef.current) clearTimeout(calibTimerRef.current);
    };
  }, [startListening, stopListening]);

  return { ...state, requestPermission };
}
