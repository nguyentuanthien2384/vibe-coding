import { NextResponse } from 'next/server';
import { ApiRequestError, serverApiFetch } from '../../../../lib/server-api';

export async function GET() {
  try {
    const data = await serverApiFetch<{
      statusCode: number;
      message: string;
      data: unknown;
    }>('/api/v1/points/summary', {
      method: 'GET',
    });

    return NextResponse.json(data);
  } catch (error: unknown) {
    const status = error instanceof ApiRequestError ? error.status : 500;
    const message = error instanceof Error ? error.message : 'Không thể tải thông tin điểm tích lũy';
    return NextResponse.json({ statusCode: status, message }, { status });
  }
}
