import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const response = await fetch(`${BACKEND_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }

    // Set accessToken cookie
    const cookieStore = await cookies();
    cookieStore.set('accessToken', data.data.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60, // 1 hour (Backend access token is 15m, but we can set longer for cookie session)

    });

    // Extract refreshToken from backend response headers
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

    // Remove tokens from response body before sending to client
    const { accessToken, ...responseData } = data.data;

    return NextResponse.json({
      status: 'success',
      data: responseData,
    });
  } catch (error: any) {
    console.error('Next.js Login Route Error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
