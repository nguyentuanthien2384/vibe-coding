import { NextRequest, NextResponse } from 'next/server';
import { ApiRequestError, serverApiFetch } from '../../../lib/server-api';

export async function GET(req: NextRequest) {
  try {
    const sessionId = req.headers.get('x-session-id') || '';
    const headers: Record<string, string> = {};
    if (sessionId) {
      headers['x-session-id'] = sessionId;
    }

    const data = await serverApiFetch<unknown>('/api/v1/cart', { headers });
    return NextResponse.json(data);
  } catch (error: unknown) {
    const status = error instanceof ApiRequestError ? error.status : 500;
    const message = error instanceof Error ? error.message : 'Lỗi hệ thống khi lấy giỏ hàng';
    return NextResponse.json({ statusCode: status, message }, { status });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const sessionId = req.headers.get('x-session-id') || '';
    const headers: Record<string, string> = {};
    if (sessionId) {
      headers['x-session-id'] = sessionId;
    }

    const data = await serverApiFetch<unknown>('/api/v1/cart', {
      method: 'DELETE',
      headers,
    });
    return NextResponse.json(data);
  } catch (error: unknown) {
    const status = error instanceof ApiRequestError ? error.status : 500;
    const message = error instanceof Error ? error.message : 'Lỗi dọn dẹp giỏ hàng';
    return NextResponse.json({ statusCode: status, message }, { status });
  }
}
