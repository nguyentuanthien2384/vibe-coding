import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

const BACKEND_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

export async function POST() {
  const cookieStore = await cookies();
  try {
    const accessToken = cookieStore.get('accessToken')?.value;
    const refreshToken = cookieStore.get('refreshToken')?.value;

    if (accessToken || refreshToken) {
      const headers: Record<string, string> = {};
      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }
      if (refreshToken) {
        headers['Cookie'] = `refreshToken=${refreshToken}`;
      }

      await fetch(`${BACKEND_URL}/auth/logout`, {
        method: 'POST',
        headers,
      }).catch(() => undefined);
    }
  } catch (error) {
    console.error('Logout Route Error:', error);
  } finally {
    cookieStore.delete('accessToken');
    cookieStore.delete('refreshToken');
  }

  return NextResponse.json({ status: 'success' });
}
