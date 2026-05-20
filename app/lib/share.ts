import { ReportData } from '../types';
import { formatTimestamp, formatCoordinate } from './geolocation';

export function buildShareText(data: ReportData, footer: string, t: (k: string) => string): string {
  const parts: string[] = [
    `🧭 *${t('appName')}*`,
    '',
    `📐 *Direction:* ${data.direction} — ${Math.round(data.heading)}°`,
  ];

  if (data.latitude !== null && data.longitude !== null) {
    parts.push('');
    parts.push(`📍 *Location*`);
    parts.push(`Lat: ${formatCoordinate(data.latitude, true)}`);
    parts.push(`Lng: ${formatCoordinate(data.longitude, false)}`);
  }

  if (data.accuracy !== null) {
    parts.push(`Accuracy: ±${Math.round(data.accuracy)} m`);
  }

  parts.push('');
  parts.push(`🕐 ${formatTimestamp(data.timestamp)}`);

  if (data.mapsLink) {
    parts.push('');
    parts.push(`🗺️ *Maps:* ${data.mapsLink}`);
  }

  parts.push('');
  parts.push(`— ${footer}`);

  return parts.join('\n');
}

/**
 * Open WhatsApp with pre-filled text.
 * Uses the universal link which works on both mobile and desktop.
 * On mobile it opens the app; on desktop it opens web.whatsapp.com.
 */
export function openWhatsApp(text: string): void {
  // whatsapp:// deep link for iOS/Android native app
  const encoded = encodeURIComponent(text);
  const nativeUrl = `whatsapp://send?text=${encoded}`;
  const webUrl    = `https://api.whatsapp.com/send?text=${encoded}`;

  // Try native app first; if it fails (desktop / no WhatsApp), fallback to web
  const iframe = document.createElement('iframe');
  iframe.style.display = 'none';
  document.body.appendChild(iframe);

  let opened = false;
  const fallbackTimer = setTimeout(() => {
    if (!opened) window.open(webUrl, '_blank', 'noopener,noreferrer');
    document.body.removeChild(iframe);
  }, 1500);

  // Attempt to open native app
  iframe.contentWindow!.location.href = nativeUrl;

  window.addEventListener('blur', function onBlur() {
    opened = true;
    clearTimeout(fallbackTimer);
    document.body.removeChild(iframe);
    window.removeEventListener('blur', onBlur);
  }, { once: true });
}

export async function shareReport(text: string): Promise<void> {
  // Try native Web Share API first (iOS Share Sheet, Android share)
  if (navigator.share) {
    try {
      await navigator.share({ title: 'Agamana Compass', text });
      return;
    } catch (err) {
      // User cancelled or not supported — fall through to WhatsApp
      if ((err as Error).name === 'AbortError') return; // User cancelled, do nothing
    }
  }

  // Direct WhatsApp
  openWhatsApp(text);
}
