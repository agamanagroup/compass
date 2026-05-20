import { ReportData } from '../types';
import { formatTimestamp } from './geolocation';

export function buildShareText(data: ReportData, footer: string, t: (k: string) => string): string {
  const lines = [
    `🧭 ${t('appName')}`,
    ``,
    `📍 ${data.direction} — ${Math.round(data.heading)}°`,
    ``,
    data.latitude !== null
      ? `Lat: ${data.latitude.toFixed(6)}, Lng: ${data.longitude?.toFixed(6)}`
      : '',
    data.accuracy !== null ? `Accuracy: ±${Math.round(data.accuracy)}m` : '',
    ``,
    `⏱️ ${formatTimestamp(data.timestamp)}`,
    data.mapsLink ? `\n🗺️ ${data.mapsLink}` : '',
    ``,
    `—`,
    footer,
  ];
  return lines.filter(Boolean).join('\n');
}

export function buildWhatsAppURL(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export async function shareReport(
  text: string,
  imageBlob: Blob | null
): Promise<'web-share' | 'whatsapp' | 'fallback'> {
  // Try Web Share API with file
  if (navigator.share && imageBlob) {
    try {
      const file = new File([imageBlob], 'agamana-compass.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], text });
        return 'web-share';
      }
    } catch {
      // fall through
    }
  }

  // Try text-only Web Share
  if (navigator.share) {
    try {
      await navigator.share({ text });
      return 'web-share';
    } catch {
      // fall through
    }
  }

  // WhatsApp fallback
  const url = buildWhatsAppURL(text);
  window.open(url, '_blank', 'noopener,noreferrer');
  return 'whatsapp';
}
