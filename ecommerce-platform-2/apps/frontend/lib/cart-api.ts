import { clientFetch } from './client-fetch';
import { ApiResponse, Cart } from './types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api/v1';

export async function fetchCart(): Promise<Cart> {
  const res = await clientFetch(`${API_BASE}/cart`);
  if (!res.ok) throw new Error('Failed to fetch cart');
  const json: ApiResponse<Cart> = await res.json();
  return json.data;
}

export async function addToCartAPI(productId: number, quantity: number): Promise<Cart> {
  const res = await clientFetch(`${API_BASE}/cart/items`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId, quantity }),
  });
  const json: ApiResponse<Cart> = await res.json();
  if (!res.ok) throw new Error((json as any).message || 'Failed to add to cart');
  return json.data;
}

export async function updateCartItemAPI(itemId: number, quantity: number): Promise<Cart> {
  const res = await clientFetch(`${API_BASE}/cart/items/${itemId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ quantity }),
  });
  const json: ApiResponse<Cart> = await res.json();
  if (!res.ok) throw new Error((json as any).message || 'Failed to update cart');
  return json.data;
}

export async function removeCartItemAPI(itemId: number): Promise<Cart> {
  const res = await clientFetch(`${API_BASE}/cart/items/${itemId}`, {
    method: 'DELETE',
  });
  const json: ApiResponse<Cart> = await res.json();
  if (!res.ok) throw new Error((json as any).message || 'Failed to remove from cart');
  return json.data;
}

export async function clearCartAPI(): Promise<Cart> {
  const res = await clientFetch(`${API_BASE}/cart`, {
    method: 'DELETE',
  });
  const json: ApiResponse<Cart> = await res.json();
  if (!res.ok) throw new Error((json as any).message || 'Failed to clear cart');
  return json.data;
}
