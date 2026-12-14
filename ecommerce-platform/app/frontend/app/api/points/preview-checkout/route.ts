import { NextRequest, NextResponse } from 'next/server';
import { ApiRequestError, serverApiFetch } from '../../../../lib/server-api';

export async function POST(req: NextRequest) {
  try {
    const body: unknown = await req.json();
    const data = await serverApiFetch<{
      statusCode: number;
      message: string;
      data: unknown;
    }>('/api/v1/points/preview-checkout', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return NextResponse.json(data);
  } catch (error: unknown) {
    const status = error instanceof ApiRequestError ? error.status : 500;
    const message = error instanceof Error ? error.message : 'Tính toán điểm checkout thất bại';
    return NextResponse.json({ statusCode: status, message }, { status });
  }
}
