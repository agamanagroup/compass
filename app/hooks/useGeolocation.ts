'use client';

import { useState, useCallback } from 'react';
import { LocationState } from '../types';
import { getPosition, generateMapsLink } from '../lib/geolocation';

export function useGeolocation() {
  const [state, setState] = useState<LocationState>({
    latitude: null,
    longitude: null,
    accuracy: null,
    timestamp: null,
    permissionState: 'unknown',
    error: null,
    mapsLink: null,
  });

  const fetchLocation = useCallback(async () => {
    setState((prev) => ({ ...prev, permissionState: 'loading', error: null }));
    try {
      const pos = await getPosition();
      setState({
        latitude: pos.latitude,
        longitude: pos.longitude,
        accuracy: pos.accuracy,
        timestamp: pos.timestamp,
        permissionState: 'granted',
        error: null,
        mapsLink: generateMapsLink(pos.latitude, pos.longitude),
      });
    } catch (err) {
      const error = err instanceof Error ? err.message : 'GPS_UNAVAILABLE';
      setState((prev) => ({
        ...prev,
        permissionState: error === 'GPS_DENIED' ? 'denied' : 'unknown',
        error,
      }));
    }
  }, []);

  return { ...state, fetchLocation };
}
