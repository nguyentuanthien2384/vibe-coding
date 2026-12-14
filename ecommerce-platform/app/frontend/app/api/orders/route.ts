import { NextRequest, NextResponse } from 'next/server';
import { ApiRequestError, serverApiFetch } from '../../../lib/server-api';

export async function POST(req: NextRequest) {
  try {
    const body: unknown = await req.json();
    const sessionId = req.headers.get('x-session-id') || '';
    const headers: Record<string, string> = {};
    if (sessionId) {
      headers['x-session-id'] = sessionId;
    }

    const data = await serverApiFetch<unknown>('/api/v1/orders', {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });

    return NextResponse.json(data, { status: 201 });
  } catch (error: unknown) {
    const status = error instanceof ApiRequestError ? error.status : 500;
    const message = error instanceof Error ? error.message : 'Không thể tạo đơn hàng. Vui lòng thử lại.';
    return NextResponse.json(
      {
        statusCode: status,
        message,
      },
      { status },
    );
  }
}
