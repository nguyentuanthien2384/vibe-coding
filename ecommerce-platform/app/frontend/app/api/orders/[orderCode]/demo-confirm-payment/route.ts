import { NextRequest, NextResponse } from 'next/server';
import { ApiRequestError, serverApiFetch } from '../../../../../lib/server-api';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ orderCode: string }> },
) {
  if (
    process.env.NODE_ENV === 'production' &&
    process.env.ENABLE_DEMO_PAYMENT !== 'true'
  ) {
    return NextResponse.json(
      { message: 'Tính năng xác nhận thanh toán demo bị tắt ở môi trường production' },
      { status: 403 },
    );
  }

  try {
    const { orderCode } = await params;
    const sessionId = request.headers.get('x-session-id');
    const headers: Record<string, string> = {};
    if (sessionId) headers['x-session-id'] = sessionId;

    const data = await serverApiFetch<unknown>(
      `/api/v1/orders/${encodeURIComponent(orderCode)}/demo-confirm-payment`,
      { method: 'POST', headers },
    );
    return NextResponse.json(data);
  } catch (error: unknown) {
    const status = error instanceof ApiRequestError ? error.status : 500;
    const message = error instanceof Error ? error.message : 'Không thể xác nhận thanh toán';
    return NextResponse.json({ message }, { status });
  }
}
