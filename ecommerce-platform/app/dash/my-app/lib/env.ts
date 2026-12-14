/**
 * Helper chuẩn hóa URL của Backend API.
 * - Client-side / Image URLs: dùng NEXT_PUBLIC_API_URL (public domain, ví dụ https://api.domain.com)
 * - Server-side (SSR / BFF Route Handlers): ưu tiên INTERNAL_API_URL (ví dụ http://backend:3001 trong Docker)
 */
export function normalizeUrl(raw: string): string {
  let url = raw.trim();
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = `https://${url}`;
  }
  return url.replace(/\/+$/, '');
}

export function getApiBaseUrl(raw?: string): string {
  const value = raw || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
  return normalizeUrl(value);
}

export function getServerApiBaseUrl(): string {
  const value =
    process.env.INTERNAL_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    'http://localhost:3001';
  return normalizeUrl(value);
}

export const API_BASE = getApiBaseUrl();
export const SERVER_API_BASE = getServerApiBaseUrl();
