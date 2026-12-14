"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { ImageUpload } from "@/components/ui/image-upload";
import { useSettings, useUpdateSettings } from "@/hooks/use-settings";

interface GeneralSettingsFormProps {
  registerSave?: (fn: () => Promise<void>) => void;
}

export const GeneralSettingsForm = ({ registerSave }: GeneralSettingsFormProps) => {
  const { data: settings, isLoading } = useSettings("general");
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
      site_name: "",
      site_description: "",
      site_logo: "",
      site_favicon: "",
      copyright_text: "",
    },
  });

  // Đăng ký các trường ảnh để validation hoạt động
  useEffect(() => {
    register("site_logo", { required: "Vui lòng upload Logo website" });
    register("site_favicon", { required: "Vui lòng upload Favicon" });
  }, [register]);

  useEffect(() => {
    if (settings) {
      reset({
        site_name: settings.site_name || "",
        site_description: settings.site_description || "",
        site_logo: settings.site_logo || "",
        site_favicon: settings.site_favicon || "",
        copyright_text: settings.copyright_text || "",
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
        await updateSettings({ group: "general", settings: settingsPayload });
      });
    }
  }, [registerSave, trigger, getValues, updateSettings]);

  if (isLoading) {
    return <div className="p-8 text-center">Đang tải cấu hình...</div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6 bg-white p-8 rounded-3xl border border-[#E0E0E0] shadow-sm">
          <h3 className="text-xl font-bold text-[#202224]">Nhận diện thương hiệu</h3>
          
          <div className="space-y-4">
            <label className="text-sm font-bold text-[#202224] block">Logo Website <span className="text-red-500">*</span></label>
            <ImageUpload 
              value={watch("site_logo")} 
              onChange={(url) => setValue("site_logo", url, { shouldValidate: true })} 
              endpoint="/dashboard/settings/upload"
            />
            {errors.site_logo && <p className="text-xs text-red-500 font-bold">{errors.site_logo.message as string}</p>}
          </div>

          <div className="space-y-4">
            <label className="text-sm font-bold text-[#202224] block">Favicon <span className="text-red-500">*</span></label>
            <ImageUpload 
              value={watch("site_favicon")} 
              onChange={(url) => setValue("site_favicon", url, { shouldValidate: true })} 
              endpoint="/dashboard/settings/upload"
            />
            {errors.site_favicon && <p className="text-xs text-red-500 font-bold">{errors.site_favicon.message as string}</p>}
          </div>
        </div>

        <div className="space-y-6 bg-white p-8 rounded-3xl border border-[#E0E0E0] shadow-sm">
          <h3 className="text-xl font-bold text-[#202224]">Thông tin cơ bản</h3>
          
          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224]">Tên Website <span className="text-red-500">*</span></label>
            <Input 
              {...register("site_name", { required: "Vui lòng nhập tên website" })}
              error={!!errors.site_name}
              placeholder="VD: TechBite - Đồ ăn nhanh & Giao hàng" 
            />
            {errors.site_name && <p className="text-xs text-red-500 font-bold">{errors.site_name.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224]">Khẩu hiệu (Slogan) <span className="text-red-500">*</span></label>
            <Input 
              {...register("site_description", { required: "Vui lòng nhập khẩu hiệu" })}
              error={!!errors.site_description}
              placeholder="VD: Ngon miệng trong từng khoảnh khắc" 
            />
            {errors.site_description && <p className="text-xs text-red-500 font-bold">{errors.site_description.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224]">Copyright Text <span className="text-red-500">*</span></label>
            <Input 
              {...register("copyright_text", { required: "Vui lòng nhập copyright text" })}
              error={!!errors.copyright_text}
              placeholder="VD: © 2024 TechBite. All rights reserved." 
            />
            {errors.copyright_text && <p className="text-xs text-red-500 font-bold">{errors.copyright_text.message}</p>}
          </div>
        </div>
      </div>
    </div>
  );
};
