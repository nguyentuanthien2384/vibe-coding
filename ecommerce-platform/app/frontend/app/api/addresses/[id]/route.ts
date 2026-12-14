import { NextRequest, NextResponse } from 'next/server';
import { ApiRequestError, serverApiFetch } from '../../../../lib/server-api';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body: unknown = await req.json();
    const res = await serverApiFetch<{ data?: unknown }>(`/api/v1/addresses/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
    const address = res?.data ?? res;
    return NextResponse.json(address);
  } catch (error: unknown) {
    const status = error instanceof ApiRequestError ? error.status : 500;
    const message = error instanceof Error ? error.message : 'Cập nhật địa chỉ thất bại';
    return NextResponse.json({ message }, { status });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const res = await serverApiFetch<{ data?: unknown }>(`/api/v1/addresses/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    const data = res?.data ?? res;
    return NextResponse.json(data);
  } catch (error: unknown) {
    const status = error instanceof ApiRequestError ? error.status : 500;
    const message = error instanceof Error ? error.message : 'Xóa địa chỉ thất bại';
    return NextResponse.json({ message }, { status });
  }
}
