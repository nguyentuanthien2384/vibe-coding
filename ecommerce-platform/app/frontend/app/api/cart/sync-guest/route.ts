import { NextRequest, NextResponse } from 'next/server';
import { ApiRequestError, serverApiFetch } from '../../../../lib/server-api';

export async function POST(req: NextRequest) {
  try {
    const sessionId = req.headers.get('x-session-id') || '';
    const headers: Record<string, string> = {};
    if (sessionId) {
      headers['x-session-id'] = sessionId;
    }

    const data = await serverApiFetch<unknown>('/api/v1/cart/sync-guest', {
      method: 'POST',
      headers,
    });

    return NextResponse.json(data);
  } catch (error: unknown) {
    const status = error instanceof ApiRequestError ? error.status : 500;
    const message = error instanceof Error ? error.message : 'Lỗi đồng bộ giỏ hàng vãng lai';
    return NextResponse.json({ statusCode: status, message }, { status });
  }
}
