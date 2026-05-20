import { ReportData } from '../types';
import { formatTimestamp, formatCoordinate } from './geolocation';

export async function generatePDFReport(data: ReportData, footer: string): Promise<void> {
  const { jsPDF } = await import('jspdf');

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const W = 210;
  const margin = 20;

  // Background
  doc.setFillColor(18, 18, 20);
  doc.rect(0, 0, W, 297, 'F');

  // Header accent
  doc.setFillColor(74, 111, 80);
  doc.rect(0, 0, W, 3, 'F');

  // Title
  doc.setTextColor(245, 242, 235);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('AGAMANA COMPASS', margin, 25);

  doc.setTextColor(160, 190, 165);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Professional Site Navigation Report', margin, 33);

  // Divider
  doc.setDrawColor(74, 111, 80);
  doc.setLineWidth(0.5);
  doc.line(margin, 38, W - margin, 38);

  // Direction section
  doc.setTextColor(160, 190, 165);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('COMPASS HEADING', margin, 52);

  doc.setTextColor(245, 242, 235);
  doc.setFontSize(48);
  doc.setFont('helvetica', 'bold');
  doc.text(`${Math.round(data.heading)}°`, margin, 75);

  doc.setTextColor(245, 242, 235);
  doc.setFontSize(18);
  doc.text(data.direction, margin + 60, 70);

  // GPS section
  doc.setDrawColor(40, 40, 45);
  doc.setFillColor(28, 28, 32);
  doc.roundedRect(margin, 90, W - margin * 2, 80, 3, 3, 'FD');

  doc.setTextColor(160, 190, 165);
  doc.setFontSize(9);
  doc.text('GPS COORDINATES', margin + 8, 103);

  const gpsRows = [
    ['Latitude', data.latitude !== null ? formatCoordinate(data.latitude, true) : 'Not captured'],
    ['Longitude', data.longitude !== null ? formatCoordinate(data.longitude, false) : 'Not captured'],
    ['Accuracy', data.accuracy !== null ? `±${Math.round(data.accuracy)} metres` : 'Unknown'],
    ['Captured', formatTimestamp(data.timestamp)],
  ];

  let y = 115;
  for (const [label, value] of gpsRows) {
    doc.setTextColor(120, 130, 135);
    doc.setFontSize(8);
    doc.text(label, margin + 8, y);
    doc.setTextColor(220, 218, 210);
    doc.setFontSize(9);
    doc.text(value, margin + 40, y);
    y += 12;
  }

  // Maps link
  if (data.mapsLink) {
    doc.setDrawColor(40, 40, 45);
    doc.setFillColor(28, 28, 32);
    doc.roundedRect(margin, 182, W - margin * 2, 22, 3, 3, 'FD');
    doc.setTextColor(160, 190, 165);
    doc.setFontSize(8);
    doc.text('GOOGLE MAPS LINK', margin + 8, 192);
    doc.setTextColor(100, 160, 110);
    doc.setFontSize(8);
    doc.text(data.mapsLink, margin + 8, 200);
  }

  // Footer
  doc.setDrawColor(74, 111, 80);
  doc.line(margin, 270, W - margin, 270);
  doc.setTextColor(80, 90, 85);
  doc.setFontSize(8);
  doc.text(footer, margin, 280);
  doc.text(new Date().toLocaleString('en-IN'), W - margin, 280, { align: 'right' });

  doc.save(`agamana-compass-${Date.now()}.pdf`);
}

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
