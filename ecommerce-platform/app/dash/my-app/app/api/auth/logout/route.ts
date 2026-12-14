import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { getServerApiBaseUrl } from '@/lib/env';

function clearAuthCookies(response: NextResponse): void {
  const clearOpts = {
    path: '/',
    maxAge: 0,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
  };
  response.cookies.set('accessToken', '', clearOpts);
  response.cookies.set('admin_access_token', '', clearOpts);
  response.cookies.set('refreshToken', '', clearOpts);
}

export async function POST() {
  const cookieStore = await cookies();
  const accessToken =
    cookieStore.get('admin_access_token')?.value ?? cookieStore.get('accessToken')?.value;
  const refreshToken = cookieStore.get('refreshToken')?.value;

  if (accessToken || refreshToken) {
    try {
      const apiBase = getServerApiBaseUrl();
      const headers = new Headers({ 'Content-Type': 'application/json' });
      if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
      if (refreshToken) headers.set('Cookie', `refreshToken=${refreshToken}`);

      await fetch(`${apiBase}/api/v1/auth/logout`, {
        method: 'POST',
        headers,
        cache: 'no-store',
      });
    } catch {
      // Ignore upstream errors so local auth cookies are always cleared
    }
  }

  const response = NextResponse.json({
    statusCode: 200,
    message: 'Đăng xuất thành công.',
  });
  clearAuthCookies(response);
  return response;
}
