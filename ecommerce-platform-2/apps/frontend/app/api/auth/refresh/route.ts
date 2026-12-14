import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get('refreshToken')?.value;

    if (!refreshToken) {
      return NextResponse.json({ message: 'Refresh token not found' }, { status: 401 });
    }

    const response = await fetch(`${BACKEND_URL}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Cookie': `refreshToken=${refreshToken}`,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();

    if (!response.ok) {
      // If refresh fails, clear cookies
      cookieStore.delete('accessToken');
      cookieStore.delete('refreshToken');
      return NextResponse.json(data, { status: response.status });
    }

    // Set new accessToken cookie
    cookieStore.set('accessToken', data.data.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 15 * 60, // 15 minutes matching JWT TTL
    });

    // Extract new refreshToken from backend response headers
    const setCookies = response.headers.getSetCookie();
    if (setCookies.length > 0) {
      const refreshTokenCookie = setCookies.find(c => c.startsWith('refreshToken='));
      if (refreshTokenCookie) {
        const value = refreshTokenCookie.split(';')[0].split('=')[1];
        cookieStore.set('refreshToken', value, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          path: '/',
          maxAge: 7 * 24 * 60 * 60, // 7 days
        });
      }
    }

    return NextResponse.json({
      status: 'success',
      message: 'Token refreshed successfully',
    });
  } catch (error: any) {
    console.error('Next.js Refresh Route Error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
