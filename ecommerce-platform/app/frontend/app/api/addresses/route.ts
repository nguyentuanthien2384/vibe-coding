import { NextRequest, NextResponse } from 'next/server';
import { ApiRequestError, serverApiFetch } from '../../../lib/server-api';

interface AddressListPayload {
  data?: unknown[];
}

export async function GET() {
  try {
    const res = await serverApiFetch<unknown[] | AddressListPayload>('/api/v1/addresses', {
      method: 'GET',
    });
    const addresses = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
    return NextResponse.json(addresses);
  } catch (error: unknown) {
    const status = error instanceof ApiRequestError ? error.status : 500;
    const message = error instanceof Error ? error.message : 'Không thể tải danh sách địa chỉ';
    return NextResponse.json({ message }, { status });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body: unknown = await req.json();
    const res = await serverApiFetch<{ data?: unknown }>('/api/v1/addresses', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    const address = res?.data ?? res;
    return NextResponse.json(address, { status: 201 });
  } catch (error: unknown) {
    const status = error instanceof ApiRequestError ? error.status : 500;
    const message = error instanceof Error ? error.message : 'Tạo địa chỉ giao hàng thất bại';
    return NextResponse.json({ message }, { status });
  }
}
