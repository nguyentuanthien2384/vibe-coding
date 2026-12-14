import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/axios";
import { getErrorMessage } from "@/lib/utils";

export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  PROCESSING = 'PROCESSING',
  SHIPPING = 'SHIPPING',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
  RETURNED = 'RETURNED'
}

export const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
  [OrderStatus.CONFIRMED]: [OrderStatus.PROCESSING, OrderStatus.SHIPPING, OrderStatus.CANCELLED],
  [OrderStatus.PROCESSING]: [OrderStatus.SHIPPING, OrderStatus.CANCELLED],
  [OrderStatus.SHIPPING]: [OrderStatus.DELIVERED, OrderStatus.RETURNED],
  [OrderStatus.DELIVERED]: [OrderStatus.RETURNED],
  [OrderStatus.CANCELLED]: [],
  [OrderStatus.RETURNED]: [],
};

export enum PaymentStatus {
  UNPAID = 'UNPAID',
  PENDING = 'PENDING',
  PAID = 'PAID',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED'
}

export interface OrderItem {
  id: number;
  productId: number | null;
  productName: string;
  productImage: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Order {
  id: string; // Internal ID
  orderCode: string; // Display code
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  totalAmount: number;
  subTotal: number;
  shippingFee: number;
  discountAmount: number;
  pointsSpent?: number;
  pointsDiscount?: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  shippingAddress: string;
  shippingMethod: string;
  trackingNumber?: string;
  items: OrderItem[];
  timeline: {
    status: OrderStatus;
    description: string;
    createdAt: string;
  }[];
  note?: string;
  createdAt: string;
}

const mapBackendOrder = (backendOrder: any): Order => ({
  id: backendOrder.id.toString(),
  orderCode: backendOrder.orderCode,
  customerName: backendOrder.fullName,
  customerEmail: backendOrder.email,
  customerPhone: backendOrder.phone,
  totalAmount: Number(backendOrder.totalAmount),
  subTotal: Number(backendOrder.subtotal),
  shippingFee: Number(backendOrder.shippingFee),
  discountAmount: Number(backendOrder.discountAmount),
  pointsSpent: Number(backendOrder.pointsSpent || 0),
  pointsDiscount: Number(backendOrder.pointsDiscount || 0),
  status: backendOrder.orderStatus as OrderStatus,
  paymentStatus: backendOrder.paymentStatus as PaymentStatus,
  paymentMethod: backendOrder.paymentMethod,
  shippingAddress: backendOrder.address,
  shippingMethod: backendOrder.shippingMethod?.name || 'Giao hàng',
  trackingNumber: backendOrder.trackingNumber,
  items: (backendOrder.items || []).map((item: any) => ({
    id: item.id,
    productId: item.productId,
    productName: item.productName,
    productImage: item.productImage,
    quantity: item.quantity,
    unitPrice: Number(item.unitPrice),
    totalPrice: Number(item.totalPrice),
  })),
  timeline: (backendOrder.statusHistory || []).map((h: any) => ({
    status: h.status as OrderStatus,
    description: h.description,
    createdAt: h.createdAt,
  })),
  note: backendOrder.notes,
  createdAt: backendOrder.createdAt,
});

export const useOrders = (params: any) => {
  return useQuery({
    queryKey: ["dashboard-orders", params],
    queryFn: async () => {
      const response = await api.get("/orders/admin/all", { params });
      const { data, meta } = response.data;
      return {
        data: data.map(mapBackendOrder),
        meta
      };
    },
  });
};

export const useOrder = (id: string) => {
  return useQuery({
    queryKey: ["dashboard-order", id],
    queryFn: async () => {
      const response = await api.get(`/orders/${id}`);
      return mapBackendOrder(response.data?.data ?? response.data);
    },
    enabled: !!id,
  });
};

export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status, note, trackingNumber }: { id: string; status: OrderStatus; note?: string; trackingNumber?: string }) => {
      const response = await api.patch(`/orders/${id}/status`, {
        status,
        note,
        trackingNumber
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard-orders"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-order"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-overview"] });
      queryClient.invalidateQueries({ queryKey: ["orderStats"] });
      toast.success("Cập nhật trạng thái thành công");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, "Không thể cập nhật trạng thái đơn hàng"));
    },
  });
};

export const useUpdatePaymentStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: PaymentStatus }) => {
      const response = await api.patch(`/orders/${id}/payment-status`, { status });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard-orders"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-order"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-overview"] });
      queryClient.invalidateQueries({ queryKey: ["orderStats"] });
      toast.success("Cập nhật trạng thái thanh toán thành công");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, "Không thể cập nhật trạng thái thanh toán"));
    },
  });
};

export const exportOrders = async (params: Record<string, unknown>) => {
  try {
    const response = await api.get("/orders/admin/export", {
      params,
      responseType: 'blob',
    });

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `bao-cao-don-hang-${Date.now()}.xlsx`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error("Export error:", error);
    toast.error(getErrorMessage(error, "Có lỗi khi xuất báo cáo"));
    throw error;
  }
};
