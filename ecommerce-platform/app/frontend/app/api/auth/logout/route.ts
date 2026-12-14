import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getServerApiBaseUrl } from '@/lib/env';

/**
 * POST /api/auth/logout
 * Gọi NestJS POST /api/v1/auth/logout để thu hồi Refresh Token & Blacklist Access Token trên Redis,
 * sau đó xóa toàn bộ HttpOnly Cookies phía trình duyệt.
 */
export async function POST() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get('accessToken')?.value;
  const refreshToken = cookieStore.get('refreshToken')?.value;

  if (accessToken || refreshToken) {
    try {
      const apiBase = getServerApiBaseUrl();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }
      if (refreshToken) {
        headers['Cookie'] = `refreshToken=${refreshToken}`;
      }

      await fetch(`${apiBase}/api/v1/auth/logout`, {
        method: 'POST',
        headers,
      });
    } catch {
      // Vẫn xóa cookies trình duyệt kể cả khi backend không phản hồi
    }
  }

  const response = NextResponse.json({
    statusCode: 200,
    message: 'Đã đăng xuất thành công',
  });

  response.cookies.delete({ name: 'accessToken', path: '/' });
  response.cookies.delete({ name: 'refreshToken', path: '/' });

  return response;
}
