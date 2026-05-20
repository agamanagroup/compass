export interface CompassState {
  heading: number | null;
  accuracy: number | null;
  isAvailable: boolean;
  permissionState: 'unknown' | 'granted' | 'denied' | 'prompt';
  isCalibrating: boolean;
  error: string | null;
}

export interface LocationState {
  latitude: number | null;
  longitude: number | null;
  accuracy: number | null;
  timestamp: number | null;
  permissionState: 'unknown' | 'granted' | 'denied' | 'loading';
  error: string | null;
  mapsLink: string | null;
}

export interface ReportData {
  heading: number;
  direction: string;
  latitude: number | null;
  longitude: number | null;
  accuracy: number | null;
  timestamp: number;
  mapsLink: string | null;
}

export type Language = 'en' | 'kn';

export type DirectionName =
  | 'North'
  | 'North-East'
  | 'East'
  | 'South-East'
  | 'South'
  | 'South-West'
  | 'West'
  | 'North-West';
