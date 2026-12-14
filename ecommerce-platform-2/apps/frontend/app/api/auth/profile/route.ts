import { NextResponse } from 'next/server';
import { fetchWithAuth } from '@/lib/auth-client';

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const response = await fetchWithAuth('/auth/profile', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Next.js Profile Patch Route Error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
