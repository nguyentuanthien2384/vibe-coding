const envOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

export const WHITELIST_DOMAINS = Array.from(
  new Set([
    'http://localhost:3000',
    'http://localhost:3001',
    'http://localhost:3002',
    'http://localhost:4000',
    'http://localhost:4001',
    'http://localhost:5173',
    ...envOrigins,
  ]),
);
