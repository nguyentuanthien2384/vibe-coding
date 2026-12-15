'use client';

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { usePointsConfig, useUpdatePointsConfig, PointsConfigData } from '@/hooks/use-settings';

interface PointsSettingsFormProps {
  registerSave?: (fn: () => Promise<void>) => void;
}

export const PointsSettingsForm = ({ registerSave }: PointsSettingsFormProps) => {
  const { data: config, isLoading } = usePointsConfig();
  const { mutateAsync: updatePointsConfig } = useUpdatePointsConfig();

  const {
    register,
    formState: { errors },
    reset,
    trigger,
    getValues,
  } = useForm<PointsConfigData>({
    defaultValues: {
      earnRate: 10,
      exchangeRate: 10,
      maxUsagePercentage: 50,
    },
  });

  useEffect(() => {
    if (config) {
      reset({
        earnRate: Number(config.earnRate ?? 10),
        exchangeRate: Number(config.exchangeRate ?? 10),
        maxUsagePercentage: Number(config.maxUsagePercentage ?? 50),
      });
    }
  }, [config, reset]);

  useEffect(() => {
    if (registerSave && !isLoading) {
      registerSave(async () => {
        const isValid = await trigger();
        if (!isValid) {
          throw new Error('Vui lòng điền đầy đủ thông tin hợp lệ');
        }

        const values = getValues();
        await updatePointsConfig({
          earnRate: Number(values.earnRate),
          exchangeRate: Number(values.exchangeRate),
          maxUsagePercentage: Number(values.maxUsagePercentage),
        });
      });
    }
  }, [registerSave, isLoading, trigger, getValues, updatePointsConfig]);

  if (isLoading) {
    return <div className="p-8 text-center">Đang tải cấu hình điểm...</div>;
  }

  return (
    <div className="space-y-5 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-4 bg-white p-5 rounded-2xl border border-[#E0E0E0] shadow-sm">
          <h3 className="text-lg font-bold text-[#202224]">Tỷ lệ quy đổi</h3>

          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224] block">
              Tỷ lệ tích điểm (%) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Input
                type="number"
                {...register('earnRate', {
                  valueAsNumber: true,
                  required: 'Vui lòng nhập tỷ lệ tích điểm',
                  min: { value: 0, message: 'Giá trị không âm' },
                  max: { value: 100, message: 'Giá trị tối đa 100%' },
                })}
                error={!!errors.earnRate}
                placeholder="VD: 10"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-[#202224]/60">
                %
              </span>
            </div>
            {errors.earnRate && (
              <p className="text-xs text-red-500 font-bold">{errors.earnRate.message}</p>
            )}
            <p className="text-xs text-[#202224]/50 font-medium mt-1">
              VD: Đơn 1,000,000đ, tỷ lệ tích 10% và 1 điểm = 10đ =&gt; nhận 10,000 điểm (tương đương 100,000đ).
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224] block">
              Giá trị quy đổi 1 điểm (VNĐ) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Input
                type="number"
                {...register('exchangeRate', {
                  valueAsNumber: true,
                  required: 'Vui lòng nhập giá trị quy đổi',
                  min: { value: 1, message: 'Giá trị tối thiểu là 1 VNĐ' },
                })}
                error={!!errors.exchangeRate}
                placeholder="VD: 10"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-[#202224]/60">
                VNĐ
              </span>
            </div>
            {errors.exchangeRate && (
              <p className="text-xs text-red-500 font-bold">{errors.exchangeRate.message}</p>
            )}
            <p className="text-xs text-[#202224]/50 font-medium mt-1">
              Số tiền VNĐ được giảm trừ tương ứng với 1 điểm (VD: Tỷ lệ là 10đ, dùng 100 điểm = giảm 1,000đ).
            </p>
          </div>
        </div>

        <div className="space-y-4 bg-white p-5 rounded-2xl border border-[#E0E0E0] shadow-sm">
          <h3 className="text-lg font-bold text-[#202224]">Giới hạn sử dụng</h3>

          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224] block">
              Số điểm tối đa được dùng (%) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Input
                type="number"
                {...register('maxUsagePercentage', {
                  valueAsNumber: true,
                  required: 'Vui lòng nhập giới hạn sử dụng',
                  min: { value: 0, message: 'Giá trị không âm' },
                  max: { value: 100, message: 'Giá trị tối đa 100%' },
                })}
                error={!!errors.maxUsagePercentage}
                placeholder="VD: 50"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-[#202224]/60">
                %
              </span>
            </div>
            {errors.maxUsagePercentage && (
              <p className="text-xs text-red-500 font-bold">{errors.maxUsagePercentage.message}</p>
            )}
            <p className="text-xs text-[#202224]/50 font-medium mt-1">
              Phần trăm tối đa của giá trị đơn hàng có thể thanh toán bằng điểm.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
