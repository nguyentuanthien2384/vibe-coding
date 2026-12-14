import { NextRequest, NextResponse } from "next/server";
import { ApiRequestError, serverApiFetch } from "@/lib/server-api";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ orderCode: string }> }
) {
  const { orderCode } = await params;

  if (!orderCode) {
    return NextResponse.json(
      { error: "Thiếu mã đơn hàng" },
      { status: 400 }
    );
  }

  try {
    const sessionId = request.headers.get("x-session-id");
    const headers: Record<string, string> = {};
    if (sessionId) {
      headers["x-session-id"] = sessionId;
    }

    const data = await serverApiFetch<{
      statusCode: number;
      message: string;
      data: unknown;
    }>(`/api/v1/orders/${encodeURIComponent(orderCode)}`, {
      method: "GET",
      headers,
    });

    return NextResponse.json(data.data, { status: 200 });
  } catch (error: unknown) {
    const statusCode = error instanceof ApiRequestError ? error.status : 500;
    const message = error instanceof Error ? error.message : "Không thể lấy chi tiết đơn hàng";
    return NextResponse.json({ error: message }, { status: statusCode });
  }
}
