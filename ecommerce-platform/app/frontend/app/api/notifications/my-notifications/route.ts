import { NextResponse } from 'next/server';
import { ApiRequestError, serverApiFetch } from '@/lib/server-api';
import { EmailLogsResponse } from '@/types/email-log.types';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const queryString = searchParams.toString();
    const targetPath = `/api/v1/mail/my-notifications${queryString ? `?${queryString}` : ''}`;

    const data = await serverApiFetch<EmailLogsResponse>(targetPath);

    return NextResponse.json(data);
  } catch (error: unknown) {
    const status = error instanceof ApiRequestError ? error.status : 500;
    const message =
      error instanceof Error ? error.message : 'Không thể lấy thông báo của bạn';
    return NextResponse.json({ message }, { status });
  }
}
