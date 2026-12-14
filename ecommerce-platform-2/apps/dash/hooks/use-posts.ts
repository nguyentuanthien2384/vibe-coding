import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";

export interface Author {
  id: number;
  fullName: string;
  email: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
}

export interface Post {
  id: number;
  title: string;
  slug: string;
  content: any;
  thumbnail?: string;
  isPublished: boolean;
  publishedAt?: string;
  categoryId?: number;
  authorId: number;
  category?: Category;
  author: Author;
  tags: { tag: Tag }[];
  createdAt: string;
  updatedAt: string;
}

export interface GetPostsParams {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: number;
  tagId?: number;
  isPublished?: boolean;
}

export const useAdminPosts = (params: GetPostsParams) => {
  return useQuery({
    queryKey: ["admin-posts", params],
    queryFn: async () => {
      const { data } = await api.get("/admin/posts", { params });
      return data;
    },
  });
};

export const useAdminPost = (id: string | number) => {
  return useQuery({
    queryKey: ["admin-post", String(id)],
    queryFn: async () => {
      const { data } = await api.get(`/admin/posts/${id}`);
      return data;
    },
    enabled: !!id,
  });
};

export const useCreatePost = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => {
      const { data: response } = await api.post("/admin/posts", data);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-posts"] });
      toast.success("Tạo bài viết thành công");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, "Có lỗi xảy ra khi tạo bài viết"));
    },
  });
};

export const useUpdatePost = (id: number | string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const { data: response } = await api.put(`/admin/posts/${id}`, data);
      return response;
    },
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ["admin-post", String(id)] });
      queryClient.invalidateQueries({ queryKey: ["admin-posts"] });
      toast.success("Cập nhật bài viết thành công");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, "Có lỗi xảy ra khi cập nhật bài viết"));
    },
  });
};

export const useDeletePost = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/admin/posts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-posts"] });
      toast.success("Xóa bài viết thành công");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, "Có lỗi xảy ra khi xóa bài viết"));
    },
  });
};
