import { NextRequest, NextResponse } from 'next/server';
import { ApiRequestError, serverApiFetch } from '@/lib/server-api';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = searchParams.get('page') || '1';
    const limit = searchParams.get('limit') || '10';

    const data = await serverApiFetch<unknown>(
      `/api/v1/notifications?page=${encodeURIComponent(page)}&limit=${encodeURIComponent(limit)}`,
      { method: 'GET', cache: 'no-store' },
    );
    return NextResponse.json(data, { status: 200 });
  } catch (error: unknown) {
    const status = error instanceof ApiRequestError ? error.status : 500;
    const message = error instanceof Error ? error.message : 'Không thể tải danh sách thông báo';
    return NextResponse.json({ message }, { status });
  }
}
