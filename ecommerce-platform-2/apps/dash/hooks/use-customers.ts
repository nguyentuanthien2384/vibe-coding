import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";

export interface Customer {
  id: number | string;
  role: 'CUSTOMER' | 'GUEST';
  fullName: string;
  email: string;
  phone: string;
  status: boolean;
  internalNotes?: string | null;
  points?: number;
  orderCount: number;
  totalSpent: number;
  createdAt: string;
}

export interface CustomerQuery {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  status?: string;
}

export const useCustomers = (query: CustomerQuery) => {
  return useQuery({
    queryKey: ["customers", query],
    queryFn: async () => {
      const { data } = await api.get("/customers", { params: query });
      return data;
    },
  });
};

export const useCustomer = (id: string) => {
  return useQuery({
    queryKey: ["customers", id],
    queryFn: async () => {
      const { data } = await api.get(`/customers/${id}`);
      return data;
    },
    enabled: !!id,
  });
};

export const useCreateCustomer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (customerData: Record<string, unknown>) => {
      const { data } = await api.post("/customers", customerData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      toast.success("Thêm khách hàng thành công");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, "Có lỗi xảy ra khi thêm khách hàng"));
    },
  });
};

export const useUpdateCustomer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string | number; data: Record<string, unknown> }) => {
      const { data: response } = await api.patch(`/customers/${id}`, data);
      return response;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      queryClient.invalidateQueries({ queryKey: ["customers", variables.id.toString()] });
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, "Không thể cập nhật khách hàng"));
    },
  });
};

export const useAddAddress = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ customerId, data }: { customerId: string | number; data: Record<string, unknown> }) => {
      const { data: response } = await api.post(`/customers/${customerId}/addresses`, data);
      return response;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["customers", variables.customerId.toString()] });
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, "Không thể thêm địa chỉ"));
    },
  });
};

export const useUpdateCustomerStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, isActive }: { id: number | string; isActive: boolean }) => {
      const { data } = await api.patch(`/customers/${id}/status`, { isActive });
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      queryClient.invalidateQueries({ queryKey: ["customers", variables.id.toString()] });
      toast.success(`Đã ${variables.isActive ? "kích hoạt" : "khóa"} tài khoản khách hàng`);
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, "Không thể cập nhật trạng thái"));
    },
  });
};

export const useAdjustCustomerPoints = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { userId: number; points: number; description: string }) => {
      const { data } = await api.post("/admin/points/adjust", payload);
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      queryClient.invalidateQueries({ queryKey: ["customers", variables.userId.toString()] });
      toast.success("Điều chỉnh điểm thưởng thành công");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, "Không thể điều chỉnh điểm thưởng"));
    },
  });
};
