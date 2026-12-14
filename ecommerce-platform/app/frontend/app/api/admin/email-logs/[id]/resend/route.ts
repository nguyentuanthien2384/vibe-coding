import { NextResponse } from 'next/server';
import { ApiRequestError, serverApiFetch } from '@/lib/server-api';
import { ResendEmailResponse } from '@/types/email-log.types';

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const targetPath = `/api/v1/admin/email-logs/${encodeURIComponent(id)}/resend`;

    const data = await serverApiFetch<ResendEmailResponse>(targetPath, {
      method: 'POST',
    });

    return NextResponse.json(data);
  } catch (error: unknown) {
    const status = error instanceof ApiRequestError ? error.status : 500;
    const message =
      error instanceof Error ? error.message : 'Gửi lại email thất bại';
    return NextResponse.json({ message }, { status });
  }
}
