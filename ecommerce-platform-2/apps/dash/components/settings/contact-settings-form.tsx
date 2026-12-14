"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Phone, Mail, MapPin, Globe, Search } from "lucide-react";
import { Facebook, Instagram, Twitter } from "@/components/ui/icons";
import { ImageUpload } from "@/components/ui/image-upload";
import { useSettings, useUpdateSettings } from "@/hooks/use-settings";

interface ContactSettingsFormProps {
  registerSave?: (fn: () => Promise<void>) => void;
}

export const ContactSettingsForm = ({ registerSave }: ContactSettingsFormProps) => {
  const { data: settings, isLoading } = useSettings("info_seo");
  const { mutateAsync: updateSettings } = useUpdateSettings();

  const {
    register,
    formState: { errors },
    reset,
    watch,
    setValue,
    trigger,
    getValues
  } = useForm({
    defaultValues: {
      hotline: "",
      email: "",
      address: "",
      facebook_url: "",
      instagram_url: "",
      twitter_url: "",
      meta_title: "",
      meta_description: "",
      meta_keywords: "",
      og_image: "",
    },
  });

  useEffect(() => {
    register("og_image", { required: "Vui lòng upload ảnh chia sẻ (OG Image)" });
  }, [register]);

  useEffect(() => {
    if (settings) {
      reset({
        hotline: settings.hotline || "",
        email: settings.email || "",
        address: settings.address || "",
        facebook_url: settings.facebook_url || "",
        instagram_url: settings.instagram_url || "",
        twitter_url: settings.twitter_url || "",
        meta_title: settings.meta_title || "",
        meta_description: settings.meta_description || "",
        meta_keywords: settings.meta_keywords || "",
        og_image: settings.og_image || "",
      });
    }
  }, [settings, reset]);

  useEffect(() => {
    if (registerSave) {
      registerSave(async () => {
        const isValid = await trigger();
        if (!isValid) {
          throw new Error("Vui lòng điền đầy đủ thông tin bắt buộc");
        }

        const values = getValues();
        const settingsPayload = Object.entries(values).map(([key, value]) => ({
          key,
          value,
        }));
        await updateSettings({ group: "info_seo", settings: settingsPayload });
      });
    }
  }, [registerSave, trigger, getValues, updateSettings]);

  if (isLoading) {
    return <div className="p-8 text-center">Đang tải cấu hình...</div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Contact Info */}
        <div className="space-y-6 bg-white p-8 rounded-3xl border border-[#E0E0E0] shadow-sm h-full">
          <h3 className="text-xl font-bold text-[#202224]">Thông tin liên hệ</h3>
          
          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224]">Số điện thoại hotline <span className="text-red-500">*</span></label>
            <Input 
              {...register("hotline", { required: "Vui lòng nhập số hotline" })}
              error={!!errors.hotline}
              icon={<Phone className="w-4 h-4" />} 
              placeholder="0123 456 789" 
            />
            {errors.hotline && <p className="text-xs text-red-500 font-bold">{errors.hotline.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224]">Email hỗ trợ <span className="text-red-500">*</span></label>
            <Input 
              {...register("email", { 
                required: "Vui lòng nhập email hỗ trợ",
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "Email không hợp lệ"
                }
              })}
              error={!!errors.email}
              icon={<Mail className="w-4 h-4" />} 
              placeholder="support@techbite.vn" 
            />
            {errors.email && <p className="text-xs text-red-500 font-bold">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224]">Địa chỉ trụ sở <span className="text-red-500">*</span></label>
            <Input 
              {...register("address", { required: "Vui lòng nhập địa chỉ" })}
              error={!!errors.address}
              icon={<MapPin className="w-4 h-4" />} 
              placeholder="123 Đường ABC, Quận 1, TP. HCM" 
            />
            {errors.address && <p className="text-xs text-red-500 font-bold">{errors.address.message}</p>}
          </div>

          <div className="pt-4 space-y-4">
            <h4 className="text-md font-bold text-[#202224]">Mạng xã hội</h4>
            <div className="space-y-2">
              <label className="text-sm font-bold text-[#202224]">Facebook Page</label>
              <Input 
                {...register("facebook_url")}
                icon={<Facebook className="w-4 h-4" />} 
                placeholder="https://facebook.com/techbite" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-[#202224]">Instagram</label>
              <Input 
                {...register("instagram_url")}
                icon={<Instagram className="w-4 h-4" />} 
                placeholder="https://instagram.com/techbite" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-[#202224]">Twitter / X</label>
              <Input 
                {...register("twitter_url")}
                icon={<Twitter className="w-4 h-4" />} 
                placeholder="https://x.com/techbite" 
              />
            </div>
          </div>
        </div>

        {/* SEO Settings */}
        <div className="space-y-6 bg-white p-8 rounded-3xl border border-[#E0E0E0] shadow-sm h-full">
          <h3 className="text-xl font-bold text-[#202224]">Cấu hình SEO & Metadata</h3>
          
          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224]">SEO Title mặc định <span className="text-red-500">*</span></label>
            <Input 
              {...register("meta_title", { required: "Vui lòng nhập tiêu đề SEO" })}
              error={!!errors.meta_title}
              icon={<Globe className="w-4 h-4" />} 
              placeholder="Tiêu đề hiển thị trên Google" 
            />
            {errors.meta_title && <p className="text-xs text-red-500 font-bold">{errors.meta_title.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224]">SEO Description mặc định <span className="text-red-500">*</span></label>
            <Textarea 
              {...register("meta_description", { required: "Vui lòng nhập mô tả SEO" })}
              error={!!errors.meta_description}
              placeholder="Mô tả ngắn gọn về website của bạn (khoảng 160 ký tự)" 
              className="min-h-[100px] rounded-2xl"
            />
            {errors.meta_description && <p className="text-xs text-red-500 font-bold">{errors.meta_description.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224]">Từ khóa (Keywords)</label>
            <Input 
              {...register("meta_keywords")}
              icon={<Search className="w-4 h-4" />} 
              placeholder="đồ ăn nhanh, giao hàng, techbite..." 
            />
          </div>

          <div className="space-y-4 pt-2">
            <label className="text-sm font-bold text-[#202224] block">Ảnh chia sẻ (OG Image) <span className="text-red-500">*</span></label>
            <ImageUpload 
              value={watch("og_image")} 
              onChange={(url) => setValue("og_image", url, { shouldValidate: true })} 
            />
            {errors.og_image && <p className="text-xs text-red-500 font-bold">{errors.og_image.message as string}</p>}
            <p className="text-xs text-gray-400">Kích thước khuyến nghị: 1200x630px</p>
          </div>
        </div>
      </div>
    </div>
  );
};
