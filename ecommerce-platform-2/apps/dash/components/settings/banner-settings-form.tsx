"use client";

import { useEffect, useState } from "react";
import { RepeaterField } from "./repeater-field";
import { Input } from "@/components/ui/input";
import { ImageUpload } from "@/components/ui/image-upload";
import { Select } from "@/components/ui/select";
import api from "@/lib/axios";
import { toast } from "sonner";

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

export const BannerSettingsForm = ({ registerSave }: { registerSave?: (fn: () => Promise<void>) => void }) => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [deletedIds, setDeletedIds] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      setIsLoading(true);
      const response = await api.get("/dashboard/banners");
      const data = response.data?.data || [];
      setBanners(data.map((b: any) => ({
        ...b,
        id: b.id.toString(),
        imageUrl: b.imageUrl,
        linkUrl: b.linkUrl || "",
        subtitle: b.subtitle || "",
        position: b.position,
        isActive: b.isActive
      })));
    } catch (error) {
      toast.error("Không thể tải danh sách banner");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      // 1. Xử lý xóa
      for (const id of deletedIds) {
        await api.delete(`/dashboard/banners/${id}`);
      }

      // 2. Xử lý tạo mới và cập nhật
      const savePromises = banners.map(banner => {
        const payload = {
          title: banner.title,
          subtitle: banner.subtitle,
          imageUrl: banner.imageUrl,
          linkUrl: banner.linkUrl,
          position: banner.position,
          isActive: banner.isActive,
        };

        if (banner.isNew) {
          return api.post("/dashboard/banners", payload);
        } else {
          return api.patch(`/dashboard/banners/${banner.id}`, payload);
        }
      });

      await Promise.all(savePromises);

      // 3. Xử lý Reorder (giả định theo thứ tự trong mảng banners)
      const reorderPayload = banners
        .filter(b => !b.isNew) // Chỉ reorder những cái đã có ID thật
        .map((b, index) => ({
          id: parseInt(b.id),
          sortOrder: index
        }));
      
      if (reorderPayload.length > 0) {
        await api.patch("/dashboard/banners/reorder", { orders: reorderPayload });
      }

      toast.success("Lưu cấu hình banner thành công!");
      setDeletedIds([]);
      fetchBanners();
    } catch (error) {
      console.error(error);
      toast.error("Có lỗi xảy ra khi lưu banner");
      throw error;
    }
  };

  useEffect(() => {
    if (registerSave) {
      registerSave(handleSave);
    }
  }, [banners, deletedIds, registerSave]);

  const addBanner = () => {
    setBanners([
      ...banners,
      { 
        id: `new-${Date.now()}`, 
        imageUrl: "", 
        linkUrl: "", 
        title: "", 
        position: "HOME_HERO",
        isActive: true,
        isNew: true 
      }
    ]);
  };

  const removeBanner = (index: number) => {
    const banner = banners[index];
    if (!banner.isNew) {
      setDeletedIds([...deletedIds, parseInt(banner.id)]);
    }
    setBanners(banners.filter((_, i) => i !== index));
  };

  const updateBanner = (index: number, data: Partial<Banner>) => {
    const newBanners = [...banners];
    newBanners[index] = { ...newBanners[index], ...data } as Banner;
    setBanners(newBanners);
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
              <label className="text-xs font-bold text-[#202224] uppercase opacity-40">Hình ảnh Banner</label>
              <ImageUpload 
                value={item.imageUrl} 
                onChange={(url) => updateBanner(index, { imageUrl: url })} 
              />
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-[#202224] uppercase opacity-40">Vị trí hiển thị</label>
                  <Select 
                    value={item.position} 
                    onChange={(e) => updateBanner(index, { position: e.target.value as any })}
                  >
                    <option value="HOME_HERO">Trang chủ (Hero)</option>
                    <option value="PRODUCT_LIST_TOP">Trang sản phẩm (Top)</option>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-[#202224] uppercase opacity-40">Tiêu đề Banner</label>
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
                  placeholder="VD: /collections/summer-sale" 
                />
              </div>
            </div>
          </div>
        )}
      />
    </div>
  );
};
