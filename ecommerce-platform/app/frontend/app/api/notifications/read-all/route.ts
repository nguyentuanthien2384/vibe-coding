import { NextResponse } from 'next/server';
import { ApiRequestError, serverApiFetch } from '@/lib/server-api';

export async function PATCH() {
  try {
    const data = await serverApiFetch<unknown>('/api/v1/notifications/read-all', {
      method: 'PATCH',
    });
    return NextResponse.json(data, { status: 200 });
  } catch (error: unknown) {
    const status = error instanceof ApiRequestError ? error.status : 500;
    const message = error instanceof Error ? error.message : 'Không thể đánh dấu đã đọc tất cả';
    return NextResponse.json({ message }, { status });
  }
}
