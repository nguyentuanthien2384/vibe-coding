import { cookies } from 'next/headers';
import { AdminProductListResponse } from '../../features/products/types/product.types';
import { getServerApiBaseUrl } from '../env';

async function serverAdminFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const cookieStore = await cookies();
  const token = cookieStore.get('admin_access_token')?.value || cookieStore.get('accessToken')?.value;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const baseUrl = getServerApiBaseUrl();
  const signal = options.signal ?? AbortSignal.timeout(4000);
  const res = await fetch(`${baseUrl}/api/v1${path}`, {
    ...options,
    headers,
    signal,
    cache: options.cache ?? 'no-store',
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: 'Lỗi server' }));
    throw new Error((body as { message?: string }).message || `HTTP ${res.status}`);
  }

  return res.json() as Promise<T>;
}

export interface GetProductsServerParams {
  page?: number;
  limit?: number;
}

export const serverProductsApi = {
  /**
   * GET /api/v1/admin/products
   * Pre-fetch trang đầu tiên từ Server Component.
   */
  getList: (params: GetProductsServerParams = {}): Promise<AdminProductListResponse> => {
    const query = new URLSearchParams();
    query.set('page', String(params.page ?? 1));
    query.set('limit', String(params.limit ?? 10));
    return serverAdminFetch<AdminProductListResponse>(`/admin/products?${query.toString()}`);
  },
};
