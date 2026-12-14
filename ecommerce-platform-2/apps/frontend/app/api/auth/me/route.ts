import { NextResponse } from 'next/server';
import { fetchWithAuth } from '@/lib/auth-client';

export async function GET() {
  try {
    const response = await fetchWithAuth('/auth/me', {
      method: 'GET',
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Next.js Me Route Error:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
