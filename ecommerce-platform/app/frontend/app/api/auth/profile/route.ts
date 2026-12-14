import { NextRequest, NextResponse } from 'next/server';
import { ApiRequestError, serverApiFetch } from '../../../../lib/server-api';
import { UserProfile } from '../../../../types/auth.types';

export async function PATCH(req: NextRequest) {
  try {
    const body: unknown = await req.json();
    const data = await serverApiFetch<{
      statusCode: number;
      message: string;
      data: UserProfile;
    }>('/api/v1/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(body),
    });

    return NextResponse.json(data);
  } catch (error: unknown) {
    const status = error instanceof ApiRequestError ? error.status : 500;
    const message = error instanceof Error ? error.message : 'Cập nhật thông tin cá nhân không thành công.';
    return NextResponse.json(
      { message },
      { status }
    );
  }
}
