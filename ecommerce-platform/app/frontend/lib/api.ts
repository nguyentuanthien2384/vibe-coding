// lib/api.ts
// Base fetch wrapper cho backend NestJS (http://localhost:3001)

import { API_BASE, getServerApiBaseUrl } from './env';

interface ApiResponse<T> {
  statusCode: number;
  message: string;
  data: T;
}

interface ApiResponseWithPagination<T> extends ApiResponse<T> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

async function apiFetch<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const baseUrl = typeof window === 'undefined' ? getServerApiBaseUrl() : API_BASE;
  const url = `${baseUrl}${path}`;
  const signal = options?.signal ?? AbortSignal.timeout(4000);
  const fetchOptions: RequestInit & { next?: { revalidate?: number | false; tags?: string[] } } =
    options?.cache === 'no-store'
      ? { ...options, signal }
      : { next: { revalidate: 60 }, ...options, signal };

  const res = await fetch(url, fetchOptions);

  if (!res.ok) {
    throw new Error(`API error ${res.status}: ${url}`);
  }

  return res.json() as Promise<T>;
}

export { apiFetch };
export type { ApiResponse, ApiResponseWithPagination };

