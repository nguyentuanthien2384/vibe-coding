"use client";

import { useEffect, useState, useCallback } from "react";
import { RepeaterField } from "./repeater-field";
import { Input } from "@/components/ui/input";
import { ImageUpload } from "@/components/ui/image-upload";
import { Select } from "@/components/ui/select";
import api from "@/lib/axios";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export type BannerPosition = "HOME_HERO" | "PRODUCT_LIST_TOP";

interface Banner {
  id: string;
  imageUrl: string;
  linkUrl: string;
  title: string;
  subtitle?: string;
  position: BannerPosition;
  isActive: boolean;
  isNew?: boolean;
}

interface ApiBanner {
  id: number;
  imageUrl: string;
  linkUrl?: string | null;
  title: string;
  subtitle?: string | null;
  position: BannerPosition;
  isActive: boolean;
}

export const BannerSettingsForm = ({ registerSave }: { registerSave?: (fn: () => Promise<void>) => void }) => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [deletedIds, setDeletedIds] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchBanners = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await api.get("/dashboard/banners");
      const data: ApiBanner[] = response.data?.data || [];
      setBanners(
        data.map((b) => ({
          id: b.id.toString(),
          imageUrl: b.imageUrl,
          linkUrl: b.linkUrl || "",
          title: b.title || "",
          subtitle: b.subtitle || "",
          position: b.position,
          isActive: b.isActive,
        })),
      );
    } catch (error) {
      toast.error(getErrorMessage(error, "Không thể tải danh sách banner"));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBanners();
  }, [fetchBanners]);

  const handleSave = useCallback(async () => {
    for (let i = 0; i < banners.length; i++) {
      const b = banners[i];
      if (!b.imageUrl.trim()) {
        throw new Error(`Banner #${i + 1}: Vui lòng upload hình ảnh banner`);
      }
      if (!b.title.trim()) {
        throw new Error(`Banner #${i + 1}: Vui lòng nhập tiêu đề banner`);
      }
    }

    try {
      // 1. Delete removed banners
      for (const id of deletedIds) {
        await api.delete(`/dashboard/banners/${id}`);
      }

      // 2. Create or update banners while preserving sortOrder and collecting real numeric IDs
      const finalIds: number[] = [];
      for (let index = 0; index < banners.length; index++) {
        const banner = banners[index];
        const payload = {
          title: banner.title.trim(),
          subtitle: banner.subtitle?.trim() || "",
          imageUrl: banner.imageUrl.trim(),
          linkUrl: banner.linkUrl.trim(),
          position: banner.position,
          isActive: banner.isActive,
          sortOrder: index,
        };

        if (banner.isNew) {
          const res = await api.post("/dashboard/banners", payload);
          const createdId = Number(res.data?.data?.id ?? res.data?.id);
          if (Number.isFinite(createdId) && createdId > 0) {
            finalIds.push(createdId);
          }
        } else {
          await api.patch(`/dashboard/banners/${banner.id}`, payload);
          finalIds.push(parseInt(banner.id, 10));
        }
      }

      // 3. Persist exact order for all existing & newly created banners
      if (finalIds.length > 0) {
        await api.patch("/dashboard/banners/reorder", {
          orders: finalIds.map((id, index) => ({ id, sortOrder: index })),
        });
      }

      toast.success("Lưu cấu hình banner thành công!");
      setDeletedIds([]);
      await fetchBanners();
    } catch (error) {
      toast.error(getErrorMessage(error, "Có lỗi xảy ra khi lưu banner"));
      throw error;
    }
  }, [banners, deletedIds, fetchBanners]);

  useEffect(() => {
    if (registerSave && !isLoading) {
      registerSave(handleSave);
    }
  }, [isLoading, handleSave, registerSave]);

  if (isLoading) {
    return (
      <div className="p-12 flex items-center justify-center gap-2 text-gray-500">
        <Loader2 className="w-5 h-5 animate-spin text-[#4880FF]" />
        <span>Đang tải danh sách banner...</span>
      </div>
    );
  }

  const addBanner = () => {
    setBanners((prev) => [
      ...prev,
      {
        id: `new-${Date.now()}`,
        imageUrl: "",
        linkUrl: "",
        title: "",
        position: "HOME_HERO",
        isActive: true,
        isNew: true,
      },
    ]);
  };

  const removeBanner = (index: number) => {
    const banner = banners[index];
    if (!banner.isNew) {
      setDeletedIds((prev) => [...prev, parseInt(banner.id, 10)]);
    }
    setBanners((prev) => prev.filter((_, i) => i !== index));
  };

  const updateBanner = (index: number, data: Partial<Banner>) => {
    setBanners((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...data } : item)),
    );
  };

  return (
    <div className="animate-in fade-in duration-500 max-w-4xl">
      <div className="mb-6">
        <h3 className="text-xl font-bold text-[#202224]">Quản lý Banner</h3>
        <p className="text-[#202224] opacity-60 text-sm mt-1">
          Cấu hình các banner hiển thị tại trang chủ hoặc trang sản phẩm
        </p>
      </div>

      <RepeaterField
        items={banners}
        onAdd={addBanner}
        onRemove={removeBanner}
        onUpdate={updateBanner}
        onReorder={setBanners}
        addButtonText="Thêm Banner mới"
        renderItem={(item, index) => (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <label className="text-xs font-bold text-[#202224] uppercase opacity-40">
                Hình ảnh Banner <span className="text-red-500">*</span>
              </label>
              <ImageUpload
                value={item.imageUrl}
                onChange={(url) => updateBanner(index, { imageUrl: url })}
              />
              <label className="inline-flex items-center gap-2 text-sm font-medium text-[#202224] cursor-pointer">
                <input
                  type="checkbox"
                  checked={item.isActive}
                  onChange={(e) => updateBanner(index, { isActive: e.target.checked })}
                  className="w-4 h-4 rounded accent-[#4880FF]"
                />
                <span>Đang hiển thị trên website</span>
              </label>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-[#202224] uppercase opacity-40">Vị trí hiển thị</label>
                  <Select
                    value={item.position}
                    onChange={(e) => updateBanner(index, { position: e.target.value as BannerPosition })}
                  >
                    <option value="HOME_HERO">Trang chủ (Hero)</option>
                    <option value="PRODUCT_LIST_TOP">Trang sản phẩm (Top)</option>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-[#202224] uppercase opacity-40">
                    Tiêu đề Banner <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={item.title}
                    onChange={(e) => updateBanner(index, { title: e.target.value })}
                    placeholder="VD: Flash Sale"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#202224] uppercase opacity-40">Mô tả phụ (Subtitle)</label>
                <Input
                  value={item.subtitle || ""}
                  onChange={(e) => updateBanner(index, { subtitle: e.target.value })}
                  placeholder="VD: Giảm giá cực sốc lên đến 50%"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#202224] uppercase opacity-40">Đường dẫn (Link)</label>
                <Input
                  value={item.linkUrl}
                  onChange={(e) => updateBanner(index, { linkUrl: e.target.value })}
                  placeholder="VD: /products?sale=true"
                />
              </div>
            </div>
          </div>
        )}
      />
    </div>
  );
};
