import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";

export interface PointsConfigData {
  earnRate: number;
  exchangeRate: number;
  maxUsagePercentage: number;
}

export const useSettings = (group: string) => {
  return useQuery({
    queryKey: ["settings", group],
    queryFn: async () => {
      const { data } = await api.get(`/dashboard/settings/${group}`);
      return data.data; // API trả về { data: { ... } }
    },
  });
};

export const useUpdateSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      group,
      settings,
    }: {
      group: string;
      settings: { key: string; value: unknown }[];
    }) => {
      const { data } = await api.patch("/dashboard/settings/bulk", { group, settings });
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["settings", variables.group] });
      toast.success("Cập nhật cấu hình thành công");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, "Có lỗi xảy ra khi cập nhật cấu hình"));
    },
  });
};

export const usePointsConfig = () => {
  return useQuery<PointsConfigData>({
    queryKey: ["points-config"],
    queryFn: async () => {
      const { data } = await api.get("/admin/points/config");
      return data.data;
    },
  });
};

export const useUpdatePointsConfig = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: PointsConfigData) => {
      const { data } = await api.put("/admin/points/config", payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["points-config"] });
      toast.success("Lưu cấu hình điểm thành công!");
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, "Không thể cập nhật cấu hình điểm"));
    },
  });
};

export const useUploadSettingAsset = () => {
  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      const { data } = await api.post("/dashboard/settings/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return data.url;
    },
  });
};
