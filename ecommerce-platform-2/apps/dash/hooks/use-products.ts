import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { toast } from "sonner";

export interface Product {
  id: number;
  name: string;
  slug: string;
  price: number;
  salePrice: number | null;
  stock: number;
  imageUrl: string;
  galleryUrls?: string[];
  shortDescription?: any;
  longDescription?: any;
  categoryId: number;
  isActive: boolean;
  category: {
    name: string;
  };
}

export interface GetProductsParams {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: number;
  isActive?: boolean;
}

export const useProducts = (params: GetProductsParams) => {
  return useQuery({
    queryKey: ["dashboard-products", params],
    queryFn: async () => {
      const { data } = await api.get("/dashboard/products", { params });
      return data;
    },
  });
};

export const useProduct = (id: string | number) => {
  return useQuery({
    queryKey: ["dashboard-product", String(id)], // Luôn dùng string cho ID
    queryFn: async () => {
      const { data } = await api.get(`/dashboard/products/${id}`);
      return data.data;
    },
    enabled: !!id,
  });
};

export const useCreateProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => {
      const { data: response } = await api.post("/dashboard/products", data);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard-products"] });
      toast.success("Thêm sản phẩm thành công");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Có lỗi xảy ra khi thêm sản phẩm");
    },
  });
};

export const useUpdateProduct = (id: number | string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => {
      console.log("DEBUG API: Updating product", id, data);
      const { data: response } = await api.put(`/dashboard/products/${id}`, data);
      return response;
    },
    onSuccess: (data) => {
      console.log("DEBUG API: Update success response", data);
      // Xóa hẳn cache cũ với key dạng string để khớp với useProduct
      queryClient.removeQueries({ queryKey: ["dashboard-product", String(id)] });
      // Invalidate toàn bộ danh sách sản phẩm
      queryClient.invalidateQueries({ 
        queryKey: ["dashboard-products"],
        refetchType: 'all'
      });
      toast.success("Cập nhật sản phẩm thành công");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Có lỗi xảy ra khi cập nhật sản phẩm");
    },
  });
};

export const useDeleteProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/dashboard/products/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard-products"] });
      toast.success("Xóa sản phẩm thành công");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Có lỗi xảy ra khi xóa sản phẩm");
    },
  });
};
