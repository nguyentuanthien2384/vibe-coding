import type { NextConfig } from "next";

type RemotePattern = {
  protocol?: 'http' | 'https';
  hostname: string;
  port?: string;
  pathname?: string;
};

const remotePatterns: RemotePattern[] = [
  {
    protocol: "https",
    hostname: "images.unsplash.com",
  },
  {
    protocol: "https",
    hostname: "lh3.googleusercontent.com",
  },
  {
    protocol: "https",
    hostname: "img.vietqr.io",
  },
  {
    protocol: "https",
    hostname: "api.vietqr.io",
  },
  {
    protocol: "https",
    hostname: "api.qrserver.com",
  },
  {
    protocol: "https",
    hostname: "quickchart.io",
  },
  {
    protocol: "http",
    hostname: "localhost",
    port: "3001",
  },
  {
    protocol: "http",
    hostname: "127.0.0.1",
    port: "3001",
  },
];

function appendPatternFromUrl(rawUrl?: string): void {
  if (!rawUrl) return;
  try {
    const parsed = new URL(rawUrl);
    const protocol = parsed.protocol.replace(':', '') as 'http' | 'https';
    const port = parsed.port || undefined;
    const exists = remotePatterns.some(
      (p) => p.protocol === protocol && p.hostname === parsed.hostname && p.port === port,
    );
    if (!exists) {
      remotePatterns.push({
        protocol,
        hostname: parsed.hostname,
        port,
      });
    }
  } catch {
    // ignore invalid URL
  }
}

// Tự động thêm hostname từ biến môi trường nếu có
appendPatternFromUrl(process.env.NEXT_PUBLIC_API_URL);
appendPatternFromUrl(process.env.NEXT_PUBLIC_SITE_URL);

const nextConfig: NextConfig = {
  output: 'standalone',
  images: {
    formats: ['image/avif', 'image/webp'],
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns,
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default nextConfig;
