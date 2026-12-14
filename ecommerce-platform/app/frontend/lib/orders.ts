import { clientApiFetch } from "./client-api";
import { getOrCreateGuestSessionId } from "./cart-session";
import { MyOrdersResponse, OrderDetailData } from "../types/auth.types";

export async function getMyOrdersApi(
  page = 1,
  limit = 10,
  status?: string,
  search?: string
): Promise<MyOrdersResponse> {
  const queryParts = [`page=${page}`, `limit=${limit}`];
  if (status && status !== "ALL") {
    queryParts.push(`status=${encodeURIComponent(status)}`);
  }
  if (search && search.trim() !== "") {
    queryParts.push(`search=${encodeURIComponent(search.trim())}`);
  }

  const response = await clientApiFetch<MyOrdersResponse>(
    `/api/orders/my-orders?${queryParts.join("&")}`,
    { method: "GET" }
  );
  return response;
}

export async function getOrderDetailApi(
  orderCode: string
): Promise<OrderDetailData> {
  const sessionId = typeof window !== "undefined" ? getOrCreateGuestSessionId() : "";
  const headers: Record<string, string> = {};
  if (sessionId) {
    headers["x-session-id"] = sessionId;
  }

  const response = await clientApiFetch<OrderDetailData>(
    `/api/orders/${encodeURIComponent(orderCode)}`,
    { method: "GET", headers }
  );
  return response;
}
