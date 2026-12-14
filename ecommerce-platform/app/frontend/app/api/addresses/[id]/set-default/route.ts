import { NextRequest, NextResponse } from 'next/server';
import { ApiRequestError, serverApiFetch } from '../../../../../lib/server-api';

export async function PATCH(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const res = await serverApiFetch<{ data?: unknown }>(`/api/v1/addresses/${encodeURIComponent(id)}/set-default`, {
      method: 'PATCH',
    });
    const address = res?.data ?? res;
    return NextResponse.json(address);
  } catch (error: unknown) {
    const status = error instanceof ApiRequestError ? error.status : 500;
    const message = error instanceof Error ? error.message : 'Đặt địa chỉ mặc định thất bại';
    return NextResponse.json({ message }, { status });
  }
}
