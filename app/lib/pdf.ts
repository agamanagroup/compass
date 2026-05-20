import { ReportData } from '../types';
import { formatTimestamp, formatCoordinate } from './geolocation';

export async function generatePDFReport(data: ReportData, footer: string): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const { PDF_LOGO_B64 } = await import('./pdfLogo');

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const PW     = 210;   // page width
  const PH     = 297;   // page height
  const ML     = 18;    // margin left
  const MR     = 18;    // margin right
  const CW     = PW - ML - MR;  // content width

  // ── Helpers ──────────────────────────────────────────────────────────────
  const setFont = (size: number, weight: 'normal' | 'bold' = 'normal', color = '#000000') => {
    doc.setFontSize(size);
    doc.setFont('helvetica', weight);
    const hex = color.replace('#', '');
    const rr = parseInt(hex.slice(0,2), 16);
    const gg = parseInt(hex.slice(2,4), 16);
    const bb = parseInt(hex.slice(4,6), 16);
    doc.setTextColor(rr, gg, bb);
  };

  const fillRect = (x: number, y: number, w: number, h: number, color: string) => {
    const hex = color.replace('#','');
    doc.setFillColor(parseInt(hex.slice(0,2),16), parseInt(hex.slice(2,4),16), parseInt(hex.slice(4,6),16));
    doc.rect(x, y, w, h, 'F');
  };

  const line = (x1: number, y1: number, x2: number, y2: number, color = '#e0e0e0', lw = 0.3) => {
    doc.setDrawColor(color);
    doc.setLineWidth(lw);
    doc.line(x1, y1, x2, y2);
  };

  // ══ FULL WHITE BACKGROUND ════════════════════════════════════════════════
  fillRect(0, 0, PW, PH, '#ffffff');

  // ══ HEADER BAND (white with bottom border) ════════════════════════════
  const headerH = 28;
  fillRect(0, 0, PW, headerH, '#ffffff');

  // Logo — top left, inside header
  // PDF_LOGO_B64 is 600×158px → aspect ~3.8:1
  // Render at 50mm wide → ~13mm tall
  const logoW = 52;
  const logoH = logoW / 3.8;
  try {
    doc.addImage(PDF_LOGO_B64, 'PNG', ML, (headerH - logoH) / 2, logoW, logoH);
  } catch {
    // Fallback text if image fails
    setFont(14, 'bold', '#01473A');
    doc.text('AGAMANA', ML, 14);
  }

  // "Compass Report" label on right side of header
  setFont(9, 'normal', '#888888');
  doc.text('COMPASS REPORT', PW - MR, 12, { align: 'right' });
  setFont(7, 'normal', '#aaaaaa');
  doc.text(formatTimestamp(data.timestamp), PW - MR, 17, { align: 'right' });

  // Header bottom border
  line(0, headerH, PW, headerH, '#e8e8e8', 0.5);

  // ══ BRAND ACCENT STRIP ══════════════════════════════════════════════════
  fillRect(0, headerH, 4, PH - headerH, '#01473A');

  // ══ HEADING SECTION ══════════════════════════════════════════════════════
  let y = headerH + 16;

  setFont(9, 'normal', '#888888');
  doc.text('COMPASS HEADING', ML + 6, y);
  y += 7;

  // Big degrees number
  setFont(52, 'bold', '#0a0a0a');
  doc.text(`${Math.round(data.heading)}°`, ML + 6, y + 14);

  // Direction name beside it
  setFont(28, 'normal', '#333333');
  doc.text(data.direction, ML + 46, y + 14);

  y += 24;

  // Divider
  line(ML + 6, y, PW - MR, y, '#e8e8e8', 0.3);
  y += 8;

  // ══ GPS SECTION ══════════════════════════════════════════════════════════
  setFont(9, 'normal', '#888888');
  doc.text('GPS LOCATION', ML + 6, y);
  y += 7;

  // Bounding box for GPS data
  const boxY = y;
  const gpsRows: [string, string, boolean][] = [];

  if (data.latitude !== null) {
    gpsRows.push([
      'Latitude',
      formatCoordinate(data.latitude, true),
      false,
    ]);
    gpsRows.push([
      'Longitude',
      formatCoordinate(data.longitude!, false),
      false,
    ]);
  }
  if (data.accuracy !== null) {
    gpsRows.push(['Accuracy', `±${Math.round(data.accuracy)} metres`, true]);
  }
  if (data.timestamp !== null) {
    gpsRows.push(['Captured', formatTimestamp(data.timestamp), false]);
  }

  const rowH = 9;
  const boxH = gpsRows.length * rowH + 10;

  // GPS card background
  fillRect(ML + 6, boxY, CW - 6, boxH, '#f8f8f8');
  doc.setDrawColor('#e8e8e8');
  doc.setLineWidth(0.3);
  doc.roundedRect(ML + 6, boxY, CW - 6, boxH, 2, 2, 'D');

  let gy = boxY + 8;
  for (const [label, value, accent] of gpsRows) {
    setFont(8, 'normal', '#888888');
    doc.text(label.toUpperCase(), ML + 12, gy);
    setFont(8, 'normal', accent ? '#01473A' : '#1a1a1a');
    doc.text(value, PW - MR, gy, { align: 'right' });
    gy += rowH;
  }

  y = boxY + boxH + 8;

  // ══ MAPS LINK ════════════════════════════════════════════════════════════
  if (data.mapsLink) {
    // Maps link box
    fillRect(ML + 6, y, CW - 6, 14, '#f0f9f5');
    doc.setDrawColor('#c8e8d8');
    doc.setLineWidth(0.3);
    doc.roundedRect(ML + 6, y, CW - 6, 14, 2, 2, 'D');

    setFont(8, 'normal', '#888888');
    doc.text('GOOGLE MAPS', ML + 12, y + 6);
    setFont(7, 'normal', '#01473A');
    const shortLink = data.mapsLink.length > 60 ? data.mapsLink.slice(0, 57) + '…' : data.mapsLink;
    doc.text(shortLink, ML + 12, y + 11);

    y += 22;
  }

  // ══ FOOTER ═══════════════════════════════════════════════════════════════
  const footerY = PH - 14;
  line(ML, footerY - 3, PW - MR, footerY - 3, '#e8e8e8', 0.3);

  setFont(7, 'normal', '#aaaaaa');
  doc.text(footer, ML, footerY);
  doc.text(`Generated ${new Date().toLocaleString('en-IN')}`, PW - MR, footerY, { align: 'right' });

  // ══ SAVE ═════════════════════════════════════════════════════════════════
  const filename = `agamana-compass-${new Date().toISOString().slice(0,10)}.pdf`;
  doc.save(filename);
}

// Keep generateShareCard for WhatsApp image capture
export async function generateShareCard(
  data: ReportData,
  footer: string
): Promise<Blob | null> {
  try {
    const { default: html2canvas } = await import('html2canvas');
    const el = document.getElementById('share-card');
    if (!el) return null;
    const canvas = await html2canvas(el, {
      backgroundColor: '#121214',
      scale: 2,
      useCORS: true,
      logging: false,
    });
    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), 'image/png', 0.95);
    });
  } catch {
    return null;
  }
}
