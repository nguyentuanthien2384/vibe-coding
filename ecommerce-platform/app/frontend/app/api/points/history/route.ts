import { NextRequest, NextResponse } from 'next/server';
import { ApiRequestError, serverApiFetch } from '../../../../lib/server-api';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = searchParams.get('page') || '1';
    const limit = searchParams.get('limit') || '10';
    const type = searchParams.get('type') || 'ALL';

    const queryString = new URLSearchParams({
      page,
      limit,
      type,
    }).toString();

    const data = await serverApiFetch<{
      statusCode: number;
      message: string;
      data: unknown;
    }>(`/api/v1/points/history?${queryString}`, {
      method: 'GET',
    });

    return NextResponse.json(data);
  } catch (error: unknown) {
    const status = error instanceof ApiRequestError ? error.status : 500;
    const message = error instanceof Error ? error.message : 'Không thể tải lịch sử điểm';
    return NextResponse.json({ statusCode: status, message }, { status });
  }
}
