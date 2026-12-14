import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { ApiRequestError, serverApiFetch } from '../../../../lib/server-api';

export async function POST(req: NextRequest) {
  try {
    const body: unknown = await req.json();
    const data = await serverApiFetch<{
      statusCode: number;
      message: string;
    }>('/api/v1/auth/change-password', {
      method: 'PATCH',
      body: JSON.stringify(body),
    });

    const cookieStore = await cookies();
    try {
      cookieStore.delete('accessToken');
      cookieStore.delete('refreshToken');
    } catch {
      // Ignore if read-only context
    }

    return NextResponse.json(data);
  } catch (error: unknown) {
    const status = error instanceof ApiRequestError ? error.status : 500;
    const message = error instanceof Error ? error.message : 'Đổi mật khẩu thất bại. Vui lòng kiểm tra lại.';
    return NextResponse.json(
      { message },
      { status }
    );
  }
}
