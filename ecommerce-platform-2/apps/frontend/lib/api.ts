// ============================================================
// API Client — Next.js 14 native fetch
// Base URL reads from NEXT_PUBLIC_API_URL env variable
// 
// For authenticated requests:
// - Server-side (Server Components/Actions/Route Handlers): use fetchWithAuth from @/lib/auth-client
// - Client-side (Client Components): use clientFetch from @/lib/client-fetch
// ============================================================

import {
  ApiResponse,
  PaginatedResponse,
  Banner,
  Category,
  Product,
  ProductDetail,
  SearchSuggestProduct,
  ShippingMethod,
  CouponValidationResult,
  CreateOrderPayload,
  OrderResponse,
  Address,
  CreateAddressPayload,
  UpdateAddressPayload,
  Post
} from './types';
import { clientFetch } from './client-fetch';


const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1';


async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    // Next.js 14: no-store ensures fresh data on every request
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error(`API Error ${res.status}: ${res.statusText} — ${path}`);
  }

  return res.json() as Promise<T>;
}

async function post<T>(path: string, body: any, useClientFetch = false): Promise<T> {
  const url = `${API_BASE}${path}`;
  const options: RequestInit = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    cache: 'no-store',
  };

  const res = useClientFetch
    ? await clientFetch(url, options)
    : await fetch(url, options);

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || `API Error ${res.status}: ${res.statusText} — ${path}`);
  }

  return data as T;
}


// ────────────────────────────────────────────────────────────
// Auth APIs (Next.js Proxy)
// ────────────────────────────────────────────────────────────

export async function register(data: any): Promise<ApiResponse<any>> {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message || 'Registration failed');
  }
  return json;
}

// ────────────────────────────────────────────────────────────
// Settings APIs
// ────────────────────────────────────────────────────────────

export async function fetchSettings(): Promise<Record<string, any>> {
  const json = await get<ApiResponse<Record<string, any>>>('/public/settings');
  return json.data;
}

export async function fetchSettingsByGroup(group: string): Promise<Record<string, any>> {
  const json = await get<ApiResponse<Record<string, any>>>(`/public/settings/${group}`);
  return json.data;
}

// ────────────────────────────────────────────────────────────
// Home Page APIs
// ────────────────────────────────────────────────────────────

export async function fetchHomeBanners(): Promise<Banner[]> {
  const json = await get<ApiResponse<Banner[]>>('/banners?position=HOME_HERO');
  return json.data;
}

export async function fetchBanners(position?: string): Promise<Banner[]> {
  const url = position ? `/banners?position=${position}` : '/banners';
  const json = await get<ApiResponse<Banner[]>>(url);
  return json.data;
}

export async function fetchHomeCategories(): Promise<Category[]> {
  const json = await get<ApiResponse<Category[]>>('/categories/home');
  return json.data;
}

export async function fetchFeaturedProducts(limit = 8): Promise<Product[]> {
  const json = await get<ApiResponse<Product[]>>(`/products/featured?limit=${limit}`);
  return json.data;
}

export async function fetchProducts(params: Record<string, any>): Promise<PaginatedResponse<Product[]>> {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.append(key, String(value));
    }
  });

  const search = query.toString();
  const json = await get<PaginatedResponse<Product[]>>(`/products?${search}`);
  return json;
}

export async function fetchCategories(): Promise<Category[]> {
  const json = await get<ApiResponse<Category[]>>('/categories/tree');
  return json.data;
}

export async function fetchProductDetail(id: string): Promise<ProductDetail> {
  const json = await get<ApiResponse<ProductDetail>>(`/products/${id}`);
  return json.data;
}

export async function fetchSearchSuggest(q: string, limit = 5): Promise<SearchSuggestProduct[]> {
  if (!q) return [];
  const json = await get<ApiResponse<SearchSuggestProduct[]>>(`/products/search-suggest?q=${encodeURIComponent(q)}&limit=${limit}`);
  return json.data;
}

// ────────────────────────────────────────────────────────────
// Checkout & Order APIs
// ────────────────────────────────────────────────────────────

export async function fetchShippingMethods(): Promise<ShippingMethod[]> {
  return get<ShippingMethod[]>('/shipping-methods');
}

export async function validateCoupon(code: string, orderAmount: number): Promise<CouponValidationResult> {
  return post<CouponValidationResult>('/coupons/validate', { code, orderAmount }, true);
}

export async function placeOrder(payload: CreateOrderPayload): Promise<OrderResponse> {
  return post<OrderResponse>('/orders', payload, true);
}

export async function fetchOrderHistory(page: number = 1, limit: number = 10): Promise<{ data: any[], meta: any }> {
  const url = `${API_BASE}/orders?page=${page}&limit=${limit}`;

  const res = await clientFetch(url, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error('Failed to fetch order history');
  }
  return res.json();
}

export async function fetchOrderDetail(id: string): Promise<any> {
  const url = `${API_BASE}/orders/${id}`;
  const res = await clientFetch(url, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error('Failed to fetch order detail');
  }
  return res.json();
}

// ────────────────────────────────────────────────────────────
// Address APIs
// ────────────────────────────────────────────────────────────

export async function fetchAddresses(): Promise<Address[]> {
  const url = `${API_BASE}/addresses`;
  const res = await clientFetch(url, { cache: 'no-store' });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to fetch addresses');
  return json.data;
}

export async function createAddress(payload: CreateAddressPayload): Promise<Address> {
  const json = await post<ApiResponse<Address>>('/addresses', payload, true);
  return json.data;
}

export async function updateAddress(id: number, payload: UpdateAddressPayload): Promise<Address> {
  const url = `${API_BASE}/addresses/${id}`;
  const res = await clientFetch(url, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to update address');
  return json.data;
}

export async function deleteAddress(id: number): Promise<void> {
  const url = `${API_BASE}/addresses/${id}`;
  const res = await clientFetch(url, { method: 'DELETE' });
  if (!res.ok) {
    const json = await res.json();
    throw new Error(json.message || 'Failed to delete address');
  }
}

export async function setDefaultAddress(id: number): Promise<Address> {
  const url = `${API_BASE}/addresses/${id}/default`;
  const res = await clientFetch(url, { method: 'PATCH' });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to set default address');
  return json.data;
}

export async function fetchNotifications(page: number = 1, limit: number = 10): Promise<{ items: any[], meta: any }> {
  const url = `${API_BASE}/notifications?page=${page}&limit=${limit}`;
  const res = await clientFetch(url, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error('Failed to fetch notifications');
  }
  return res.json();
}

export async function fetchUserPoints(): Promise<{ currentPoints: number, balanceInCurrency: number, exchangeRate: number, history: any[] }> {
  const url = `${API_BASE}/points/me`;
  const res = await clientFetch(url, { cache: 'no-store' });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to fetch points info');
  return json.data;
}

export async function fetchPointsConfig(): Promise<{ earnRate: number, exchangeRate: number, maxUsagePercentage: number }> {
  const url = `${API_BASE}/admin/points/config`;
  const res = await clientFetch(url, { cache: 'no-store' });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to fetch points config');
  return json.data;
}

export async function updatePointsConfig(payload: { earnRate: number, exchangeRate: number, maxUsagePercentage: number }): Promise<any> {
  const url = `${API_BASE}/admin/points/config`;
  const res = await clientFetch(url, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to update points config');
  return json.data;
}

export async function fetchPosts(params: {
  page?: number;
  limit?: number;
  category?: string;
  tag?: string;
  search?: string;
}): Promise<PaginatedResponse<Post[]>> {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.append(key, String(value));
    }
  });
  const search = query.toString();
  const json = await get<PaginatedResponse<Post[]>>(`/posts?${search}`);
  return json;
}

export async function fetchPostDetail(slug: string): Promise<Post> {
  const json = await get<ApiResponse<Post>>(`/posts/${slug}`);
  return json.data;
}






