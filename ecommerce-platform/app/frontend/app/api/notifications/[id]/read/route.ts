import { NextRequest, NextResponse } from 'next/server';
import { ApiRequestError, serverApiFetch } from '@/lib/server-api';

export async function PATCH(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const data = await serverApiFetch<unknown>(
      `/api/v1/notifications/${encodeURIComponent(id)}/read`,
      { method: 'PATCH' },
    );
    return NextResponse.json(data, { status: 200 });
  } catch (error: unknown) {
    const status = error instanceof ApiRequestError ? error.status : 500;
    const message = error instanceof Error ? error.message : 'Không thể đánh dấu đã đọc';
    return NextResponse.json({ message }, { status });
  }
}
