import { NextRequest, NextResponse } from 'next/server';

import { getServerApiBaseUrl } from '@/lib/env';

const FORWARDED_RESPONSE_HEADERS = [
  'content-type',
  'content-disposition',
  'cache-control',
] as const;

const ALLOWED_PROXY_ROOTS = new Set([
  'admin',
  'auth',
  'notifications',
  'points',
  'settings',
  'orders',
  'products',
  'categories',
  'customers',
  'staffs',
  'blog',
  'upload',
  'banners',
  'dashboard',
]);

async function proxyAdminRequest(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  if (
    !path ||
    path.length === 0 ||
    path.some((segment) => !segment || segment === '.' || segment === '..' || segment.includes('/') || segment.includes('\\'))
  ) {
    return NextResponse.json({ message: 'Đường dẫn API không hợp lệ.' }, { status: 400 });
  }
  if (!ALLOWED_PROXY_ROOTS.has(path[0])) {
    return NextResponse.json({ message: 'Endpoint không được phép truy cập qua proxy.' }, { status: 403 });
  }

  const accessToken =
    request.cookies.get('admin_access_token')?.value ?? request.cookies.get('accessToken')?.value;

  const headers = new Headers();
  const contentType = request.headers.get('content-type');
  if (contentType) headers.set('content-type', contentType);
  if (accessToken) headers.set('authorization', `Bearer ${accessToken}`);

  const method = request.method;
  const body = method === 'GET' || method === 'HEAD' ? undefined : await request.arrayBuffer();
  const apiBase = getServerApiBaseUrl();
  const upstream = await fetch(`${apiBase}/api/v1/${path.join('/')}${request.nextUrl.search}`, {
    method,
    headers,
    body,
    cache: 'no-store',
  });

  const responseHeaders = new Headers();
  for (const header of FORWARDED_RESPONSE_HEADERS) {
    const value = upstream.headers.get(header);
    if (value) responseHeaders.set(header, value);
  }

  return new NextResponse(upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export const GET = proxyAdminRequest;
export const POST = proxyAdminRequest;
export const PUT = proxyAdminRequest;
export const PATCH = proxyAdminRequest;
export const DELETE = proxyAdminRequest;
