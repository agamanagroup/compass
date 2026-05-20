import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true,   // works for static export / Vercel
  },
  async headers() {
    return [
      {
        source: '/sw.js',
        headers: [
          { key: 'Content-Type',          value: 'application/javascript' },
          { key: 'Cache-Control',         value: 'no-cache, no-store, must-revalidate' },
          { key: 'Service-Worker-Allowed',value: '/' },
        ],
      },
      {
        source: '/manifest.json',
        headers: [{ key: 'Content-Type', value: 'application/manifest+json' }],
      },
    ];
  },
};

export default nextConfig;
