# 🧭 Agamana Compass

**Professional Site Navigation PWA**

A premium mobile compass and GPS utility designed for real estate professionals, land buyers, farmland visitors, and property site inspectors.

---

## Features

- ✅ Real-time compass with smooth animation (DeviceOrientation API — iOS + Android)
- ✅ GPS location capture with Google Maps link
- ✅ Shareable reports via Web Share API / WhatsApp fallback
- ✅ PDF download of branded report
- ✅ Bilingual — English + Kannada (ಕನ್ನಡ), persisted in localStorage
- ✅ PWA — installable on home screen, offline caching via service worker
- ✅ iOS Safari compatible with proper DeviceOrientationEvent.requestPermission flow
- ✅ Calibration helper banner when heading is unstable
- ✅ Premium dark theme — minimal, earthy-green accents

---

## Tech Stack

- Next.js 15 App Router + TypeScript
- Tailwind CSS + Framer Motion
- jsPDF (report generation) + html2canvas (share card)
- Custom service worker (no next-pwa dependency needed)

---

## Project Structure

```
app/
  components/
    Compass/          Animated compass rose
    DirectionCard/    Heading + direction display
    LocationCard/     GPS data panel
    ShareCard/        Share button + hidden render card
    CalibrationHelper/ Figure-8 calibration banner
    LanguageSwitcher/ EN / Kannada toggle
    InstallPrompt/    PWA install banner
  hooks/
    useCompass.ts     DeviceOrientation + EMA smoothing
    useGeolocation.ts GPS capture
    useI18n.ts        Language management
    useInstallPrompt.ts  PWA install prompt
  lib/
    compass.ts        Heading math, direction lookup, smoothing
    geolocation.ts    GPS utilities, coordinate formatting
    pdf.ts            jsPDF report + html2canvas card
    share.ts          Web Share API + WhatsApp fallback
    i18n.ts           Translation loader with cache
  types/index.ts
public/
  icons/              PWA icons 72px–512px
  locales/en.json     English translations
  locales/kn.json     Kannada translations
  manifest.json       PWA manifest
  sw.js               Service worker (cache-first static, network-first nav)
```

---

## Local Development

```bash
npm install
npm run dev
# Open http://localhost:3000 on mobile or DevTools device mode
```

For compass sensor testing on desktop:
Chrome DevTools → More tools → Sensors → Override orientation

---

## Deploy to Vercel

```bash
# Option 1: CLI
npm i -g vercel && vercel --prod

# Option 2: GitHub
# Push to GitHub → vercel.com → New Project → Import → Deploy
```

No environment variables required.

---

## iOS Compass Notes

iOS 13+ requires explicit user permission for DeviceOrientationEvent.
The app detects this automatically and shows an "Enable Compass" button.
Permission must be requested from a user-initiated tap (browser requirement).

---

## Adding Languages

1. Add public/locales/{lang}.json (copy en.json as template)
2. Add to Language type in app/types/index.ts
3. Add toggle option in LanguageSwitcher/index.tsx

---

Built for India's real estate and land inspection professionals.
