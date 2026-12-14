import { Logger } from '@nestjs/common';

const logger = new Logger('JwtSecretConfig');
let warnedAccessFallback = false;
let warnedRefreshFallback = false;

const DEV_ACCESS_FALLBACK = 'techbite-ecommerce-jwt-access-secret-2026';
const DEV_REFRESH_FALLBACK = 'techbite-ecommerce-jwt-refresh-secret-2026';

export function getJwtAccessSecret(): string {
  const secret = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET;
  if (secret && secret.trim().length > 0) {
    return secret;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_ACCESS_SECRET (or JWT_SECRET) must be configured in production');
  }

  if (!warnedAccessFallback) {
    logger.warn('JWT_ACCESS_SECRET is not set; using development fallback secret');
    warnedAccessFallback = true;
  }
  return DEV_ACCESS_FALLBACK;
}

export function getJwtRefreshSecret(): string {
  const secret = process.env.JWT_REFRESH_SECRET;
  if (secret && secret.trim().length > 0) {
    return secret;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_REFRESH_SECRET must be configured in production');
  }

  if (!warnedRefreshFallback) {
    logger.warn('JWT_REFRESH_SECRET is not set; using development fallback secret');
    warnedRefreshFallback = true;
  }
  return DEV_REFRESH_FALLBACK;
}
