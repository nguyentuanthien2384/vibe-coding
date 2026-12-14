import { NextRequest, NextResponse } from 'next/server';
import { ApiRequestError, serverApiFetch } from '../../../../../lib/server-api';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ orderCode: string }> },
) {
  try {
    const { orderCode } = await params;
    const data = await serverApiFetch<unknown>(
      `/api/v1/orders/${encodeURIComponent(orderCode)}/status`,
      { cache: 'no-store' },
    );

    return NextResponse.json(data);
  } catch (error: unknown) {
    const status = error instanceof ApiRequestError ? error.status : 500;
    const message = error instanceof Error ? error.message : 'Không tìm thấy thông tin đơn hàng';
    return NextResponse.json(
      {
        statusCode: status,
        message,
      },
      { status },
    );
  }
}
