"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Server, Lock, User, Hash, Mail } from "lucide-react";
import { useSettings, useUpdateSettings } from "@/hooks/use-settings";

interface SMTPSettingsFormProps {
  registerSave?: (fn: () => Promise<void>) => void;
}

export const SMTPSettingsForm = ({ registerSave }: SMTPSettingsFormProps) => {
  const { data: settings, isLoading } = useSettings("email");
  const { mutateAsync: updateSettings } = useUpdateSettings();

  const {
    register,
    formState: { errors },
    reset,
    watch,
    trigger,
    getValues
  } = useForm({
    defaultValues: {
      mail_host: "",
      mail_port: "",
      mail_user: "",
      mail_pass: "",
      mail_from_name: "",
      mail_from_address: "",
    },
  });

  useEffect(() => {
    if (settings) {
      reset({
        mail_host: settings.mail_host || "",
        mail_port: settings.mail_port || "",
        mail_user: settings.mail_user || "",
        mail_pass: "",
        mail_from_name: settings.mail_from_name || "",
        mail_from_address: settings.mail_from_address || "",
      });
    }
  }, [settings, reset]);

  const hasMailPass = Boolean(settings?.has_mail_pass);

  useEffect(() => {
    if (registerSave && !isLoading) {
      registerSave(async () => {
        const isValid = await trigger();
        if (!isValid) {
          throw new Error("Vui lòng điền đầy đủ thông tin bắt buộc");
        }

        const values = getValues();
        const settingsPayload = Object.entries(values)
          .filter(([key, value]) => !(key === "mail_pass" && hasMailPass && !value))
          .map(([key, value]) => ({
            key,
            value,
          }));
        await updateSettings({ group: "email", settings: settingsPayload });
      });
    }
  }, [registerSave, isLoading, trigger, getValues, updateSettings, hasMailPass]);

  if (isLoading) {
    return <div className="p-8 text-center">Đang tải cấu hình...</div>;
  }

  return (
    <div className="max-w-4xl animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-[#E0E0E0] shadow-sm space-y-4">
          <div>
            <h3 className="text-lg font-bold text-[#202224]">Cấu hình Email Server (SMTP)</h3>
            <p className="text-[#202224] opacity-60 text-xs md:text-sm mt-0.5">
              Thiết lập dùng để gửi thông báo đơn hàng
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-[#202224]">SMTP Host <span className="text-red-500">*</span></label>
              <Input 
                {...register("mail_host", { required: "Vui lòng nhập SMTP Host" })}
                error={!!errors.mail_host}
                icon={<Server className="w-4 h-4" />} 
                placeholder="smtp.gmail.com" 
              />
              {errors.mail_host && <p className="text-xs text-red-500 font-bold">{errors.mail_host.message}</p>}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-[#202224]">SMTP Port <span className="text-red-500">*</span></label>
              <Input 
                {...register("mail_port", { required: "Vui lòng nhập SMTP Port" })}
                error={!!errors.mail_port}
                icon={<Hash className="w-4 h-4" />} 
                placeholder="587" 
              />
              {errors.mail_port && <p className="text-xs text-red-500 font-bold">{errors.mail_port.message}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224]">Email đăng nhập <span className="text-red-500">*</span></label>
            <Input 
              {...register("mail_user", { required: "Vui lòng nhập email đăng nhập" })}
              error={!!errors.mail_user}
              icon={<User className="w-4 h-4" />} 
              placeholder="your-email@gmail.com" 
            />
            {errors.mail_user && <p className="text-xs text-red-500 font-bold">{errors.mail_user.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224]">
              Mật khẩu ứng dụng {!hasMailPass && <span className="text-red-500">*</span>}
            </label>
            <Input 
              {...register("mail_pass", {
                required: hasMailPass ? false : "Vui lòng nhập mật khẩu",
              })}
              error={!!errors.mail_pass}
              icon={<Lock className="w-4 h-4" />} 
              type="password" 
              placeholder={
                hasMailPass
                  ? "(Đã cấu hình — để trống nếu giữ nguyên)"
                  : "••••••••••••"
              }
            />
            {errors.mail_pass && <p className="text-xs text-red-500 font-bold">{errors.mail_pass.message}</p>}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E0E0E0] shadow-sm space-y-4">
          <div>
            <h3 className="text-lg font-bold text-[#202224]">Thông tin người gửi</h3>
            <p className="text-[#202224] opacity-60 text-xs md:text-sm mt-0.5">
              Hiển thị trong hộp thư của khách hàng
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224]">Tên người gửi (From Name) <span className="text-red-500">*</span></label>
            <Input 
              {...register("mail_from_name", { required: "Vui lòng nhập tên người gửi" })}
              error={!!errors.mail_from_name}
              icon={<User className="w-4 h-4" />} 
              placeholder="TechBite Support" 
            />
            {errors.mail_from_name && <p className="text-xs text-red-500 font-bold">{errors.mail_from_name.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224]">Email người gửi (From Email) <span className="text-red-500">*</span></label>
            <Input 
              {...register("mail_from_address", { 
                required: "Vui lòng nhập email người gửi",
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "Email không hợp lệ"
                }
              })}
              error={!!errors.mail_from_address}
              icon={<Mail className="w-4 h-4" />} 
              placeholder="no-reply@techbite.vn" 
            />
            {errors.mail_from_address && <p className="text-xs text-red-500 font-bold">{errors.mail_from_address.message}</p>}
          </div>

          <div className="pt-4 border-t border-[#F1F4F9]">
            <p className="text-xs text-[#202224] opacity-40">
              Lưu ý: Nếu sử dụng Gmail, vui lòng bật 2FA và sử dụng App Password.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
