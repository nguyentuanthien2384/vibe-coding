"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { CreditCard, User, Hash, Layout } from "lucide-react";
import { useSettings, useUpdateSettings } from "@/hooks/use-settings";

interface PaymentSettingsFormProps {
  registerSave?: (fn: () => Promise<void>) => void;
}

export const PaymentSettingsForm = ({ registerSave }: PaymentSettingsFormProps) => {
  const { data: settings, isLoading } = useSettings("payment");
  const { mutateAsync: updateSettings } = useUpdateSettings();

  const {
    register,
    formState: { errors },
    reset,
    trigger,
    getValues
  } = useForm({
    defaultValues: {
      bank_id: "",
      bank_account_no: "",
      bank_account_name: "",
      bank_template: "compact2",
    },
  });

  useEffect(() => {
    if (settings) {
      reset({
        bank_id: settings.bank_id || "",
        bank_account_no: settings.bank_account_no || "",
        bank_account_name: settings.bank_account_name || "",
        bank_template: settings.bank_template || "compact2",
      });
    }
  }, [settings, reset]);

  useEffect(() => {
    if (registerSave && !isLoading) {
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
        await updateSettings({ group: "payment", settings: settingsPayload });
      });
    }
  }, [registerSave, isLoading, trigger, getValues, updateSettings]);

  if (isLoading) {
    return <div className="p-8 text-center">Đang tải cấu hình...</div>;
  }

  return (
    <div className="max-w-4xl animate-in fade-in duration-500">
      <div className="bg-white p-5 rounded-2xl border border-[#E0E0E0] shadow-sm space-y-4">
        <div>
          <h3 className="text-lg font-bold text-[#202224]">Cấu hình Tài khoản Ngân hàng</h3>
          <p className="text-[#202224] opacity-60 text-xs md:text-sm mt-0.5">
            Thiết lập thông tin tài khoản nhận tiền để tạo mã QR Code thanh toán tự động.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224]">
              Mã Ngân hàng (VietQR ID) <span className="text-red-500">*</span>
            </label>
            <Input 
              {...register("bank_id", { required: "Vui lòng nhập mã ngân hàng" })}
              error={!!errors.bank_id}
              icon={<CreditCard className="w-4 h-4" />} 
              placeholder="Ví dụ: MB, VCB, ICB, ACB, TCB..." 
            />
            {errors.bank_id && <p className="text-xs text-red-500 font-bold">{errors.bank_id.message}</p>}
            <p className="text-xs text-[#202224] opacity-40 mt-1">
              Xem danh sách mã VietQR (MB: MBBank, VCB: Vietcombank, ICB: VietinBank...)
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224]">
              Số tài khoản <span className="text-red-500">*</span>
            </label>
            <Input 
              {...register("bank_account_no", { required: "Vui lòng nhập số tài khoản" })}
              error={!!errors.bank_account_no}
              icon={<Hash className="w-4 h-4" />} 
              placeholder="0987654321" 
            />
            {errors.bank_account_no && <p className="text-xs text-red-500 font-bold">{errors.bank_account_no.message}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224]">
              Tên chủ tài khoản <span className="text-red-500">*</span>
            </label>
            <Input 
              {...register("bank_account_name", { required: "Vui lòng nhập tên chủ tài khoản" })}
              error={!!errors.bank_account_name}
              icon={<User className="w-4 h-4" />} 
              placeholder="NGUYEN VAN A" 
            />
            {errors.bank_account_name && <p className="text-xs text-red-500 font-bold">{errors.bank_account_name.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224]">
              Giao diện QR (Template)
            </label>
            <select
              {...register("bank_template")}
              className="w-full h-10 px-3.5 rounded-xl border border-[#E0E0E0] bg-white text-sm text-[#202224] focus:outline-none focus:border-[#ff8c42] transition-colors"
            >
              <option value="compact">Compact (Nhỏ gọn)</option>
              <option value="compact2">Compact 2 (Đầy đủ thông tin)</option>
              <option value="qr_only">QR Only (Chỉ mã QR)</option>
              <option value="print">Print (Để in)</option>
            </select>
            <p className="text-xs text-[#202224] opacity-40 mt-1">
              Kiểu hiển thị của hình ảnh QR Code.
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-[#F1F4F9]">
          <p className="text-xs text-[#202224] opacity-40">
            * Lưu ý: Nội dung chuyển khoản khi quét QR sẽ tự động gán là Mã đơn hàng của khách hàng.
          </p>
        </div>
      </div>
    </div>
  );
};
