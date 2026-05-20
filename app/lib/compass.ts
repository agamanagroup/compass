export type DirectionKey = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';

export interface DirectionInfo {
  key: DirectionKey;
  degrees: number;
  min: number;
  max: number;
}

const DIRECTIONS: DirectionInfo[] = [
  { key: 'N',  degrees: 0,   min: 337.5, max: 22.5  },
  { key: 'NE', degrees: 45,  min: 22.5,  max: 67.5  },
  { key: 'E',  degrees: 90,  min: 67.5,  max: 112.5 },
  { key: 'SE', degrees: 135, min: 112.5, max: 157.5 },
  { key: 'S',  degrees: 180, min: 157.5, max: 202.5 },
  { key: 'SW', degrees: 225, min: 202.5, max: 247.5 },
  { key: 'W',  degrees: 270, min: 247.5, max: 292.5 },
  { key: 'NW', degrees: 315, min: 292.5, max: 337.5 },
];

export function getDirectionFromHeading(heading: number): DirectionInfo {
  const normalized = ((heading % 360) + 360) % 360;
  for (const dir of DIRECTIONS) {
    if (dir.key === 'N') {
      if (normalized >= 337.5 || normalized < 22.5) return dir;
    } else {
      if (normalized >= dir.min && normalized < dir.max) return dir;
    }
  }
  return DIRECTIONS[0];
}

// Smooth heading using exponential moving average, handles wrap-around
let smoothedHeading: number | null = null;

export function smoothHeading(raw: number, alpha: number = 0.15): number {
  const normalized = ((raw % 360) + 360) % 360;
  if (smoothedHeading === null) {
    smoothedHeading = normalized;
    return normalized;
  }
  // Handle wrap-around (e.g., 350° → 10°)
  let diff = normalized - smoothedHeading;
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  smoothedHeading = ((smoothedHeading + alpha * diff) + 360) % 360;
  return smoothedHeading;
}

export function resetSmoothing(): void {
  smoothedHeading = null;
}

// Detect if heading is fluctuating (for calibration prompt)
const recentHeadings: number[] = [];
export function isHeadingUnstable(heading: number): boolean {
  recentHeadings.push(heading);
  if (recentHeadings.length > 10) recentHeadings.shift();
  if (recentHeadings.length < 5) return false;
  const max = Math.max(...recentHeadings);
  const min = Math.min(...recentHeadings);
  return (max - min) > 25;
}

export function formatHeading(degrees: number): string {
  return `${Math.round(degrees)}°`;
}

// Check iOS permission requirement
export function requiresOrientationPermission(): boolean {
  return (
    typeof DeviceOrientationEvent !== 'undefined' &&
    typeof (DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> }).requestPermission === 'function'
  );
}

export async function requestOrientationPermission(): Promise<boolean> {
  try {
    const requestFn = (DeviceOrientationEvent as unknown as { requestPermission: () => Promise<string> }).requestPermission;
    const result = await requestFn();
    return result === 'granted';
  } catch {
    return false;
  }
}
