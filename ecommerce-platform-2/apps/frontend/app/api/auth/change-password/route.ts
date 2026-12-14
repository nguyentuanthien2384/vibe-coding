import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { fetchWithAuth } from '@/lib/auth-client';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const response = await fetchWithAuth('/auth/change-password', {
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

    const cookieStore = await cookies();
    cookieStore.delete('accessToken');
    cookieStore.delete('refreshToken');

    return NextResponse.json(data);
  } catch (error: unknown) {
    console.error('Next.js Change Password Route Error:', error);
    return NextResponse.json(
      { message: 'Internal Server Error' },
      { status: 500 },
    );
  }
}
