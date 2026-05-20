'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { LocationState } from '../types';
import { generateMapsLink } from '../lib/geolocation';

export function useGeolocation() {
  const [state, setState] = useState<LocationState>({
    latitude:        null,
    longitude:       null,
    accuracy:        null,
    timestamp:       null,
    permissionState: 'unknown',
    error:           null,
    mapsLink:        null,
  });

  const watchIdRef = useRef<number | null>(null);

  const stopWatch = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  const startWatch = useCallback(() => {
    if (!navigator.geolocation) {
      setState(p => ({ ...p, permissionState: 'unknown', error: 'GPS_UNAVAILABLE' }));
      return;
    }

    stopWatch();
    setState(p => ({ ...p, permissionState: 'loading', error: null }));

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        setState({
          latitude,
          longitude,
          accuracy,
          timestamp:       pos.timestamp,
          permissionState: 'granted',
          error:           null,
          mapsLink:        generateMapsLink(latitude, longitude),
        });
      },
      (err) => {
        const error =
          err.code === GeolocationPositionError.PERMISSION_DENIED
            ? 'GPS_DENIED'
            : err.code === GeolocationPositionError.TIMEOUT
            ? 'GPS_TIMEOUT'
            : 'GPS_UNAVAILABLE';
        setState(p => ({
          ...p,
          permissionState: error === 'GPS_DENIED' ? 'denied' : 'unknown',
          error,
        }));
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 3000 }
    );
  }, [stopWatch]);

  // Auto-start on mount; clean up on unmount
  useEffect(() => {
    startWatch();
    return stopWatch;
  }, [startWatch, stopWatch]);

  // Manual re-trigger (e.g., after permission denied and user re-enables)
  const fetchLocation = useCallback(() => {
    startWatch();
  }, [startWatch]);

  return { ...state, fetchLocation };
}
