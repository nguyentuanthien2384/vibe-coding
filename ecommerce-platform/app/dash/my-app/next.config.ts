import type { NextConfig } from "next";

type RemotePattern = {
  protocol?: 'http' | 'https';
  hostname: string;
  port?: string;
  pathname?: string;
};

const remotePatterns: RemotePattern[] = [
  {
    protocol: 'https',
    hostname: 'i.pravatar.cc',
  },
  {
    protocol: 'https',
    hostname: 'images.unsplash.com',
  },
  {
    protocol: 'http',
    hostname: 'localhost',
    port: '3001',
  },
  {
    protocol: 'http',
    hostname: '127.0.0.1',
    port: '3001',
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
appendPatternFromUrl(process.env.NEXT_PUBLIC_FRONTEND_URL);

const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/+$/, '');

const nextConfig: NextConfig = {
  output: 'standalone',
  basePath: basePath ? basePath : undefined,
  assetPrefix: basePath ? basePath : undefined,
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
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
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
};

export default nextConfig;
