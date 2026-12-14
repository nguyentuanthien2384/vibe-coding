'use client';

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

interface PointsSettingsFormProps {
  registerSave?: (fn: () => Promise<void>) => void;
}

export const PointsSettingsForm = ({ registerSave }: PointsSettingsFormProps) => {
  // Mock data as per DATA FETCHING rules
  const mockPointsConfig = {
    points_earn_rate: 10, // 10% of order value
    points_to_currency_rate: 10, // 1 point = 10 VNĐ
    max_points_usage_per_order: 50, // Max 50% of order value
  };

  const {
    register,
    formState: { errors },
    reset,
    trigger,
    getValues,
  } = useForm({
    defaultValues: {
      points_earn_rate: mockPointsConfig.points_earn_rate,
      points_to_currency_rate: mockPointsConfig.points_to_currency_rate,
      max_points_usage_per_order: mockPointsConfig.max_points_usage_per_order,
    },
  });

  useEffect(() => {
    if (registerSave) {
      registerSave(async () => {
        const isValid = await trigger();
        if (!isValid) {
          throw new Error('Vui lòng điền đầy đủ thông tin hợp lệ');
        }
        
        const values = getValues();
        console.log('Points Config Saved:', values);
        toast.success('Lưu cấu hình điểm thành công!');
      });
    }
  }, [registerSave, trigger, getValues]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6 bg-white p-8 rounded-3xl border border-[#E0E0E0] shadow-sm">
          <h3 className="text-xl font-bold text-[#202224]">Tỷ lệ quy đổi</h3>
          
          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224] block">
              Tỷ lệ tích điểm (%) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Input 
                type="number"
                {...register('points_earn_rate', { 
                  required: 'Vui lòng nhập tỷ lệ tích điểm',
                  min: { value: 0, message: 'Giá trị không âm' },
                  max: { value: 100, message: 'Giá trị tối đa 100%' }
                })}
                error={!!errors.points_earn_rate}
                placeholder="VD: 10" 
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-[#202224]/60">
                %
              </span>
            </div>
            {errors.points_earn_rate && <p className="text-xs text-red-500 font-bold">{errors.points_earn_rate.message}</p>}
            <p className="text-xs text-[#202224]/50 font-medium mt-1">
              Phần trăm giá trị đơn hàng sẽ được chuyển thành điểm (VD: Đơn 1,000,000đ, 10% = 100,000 điểm).
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224] block">
              Giá trị quy đổi 1 điểm (VNĐ) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Input 
                type="number"
                {...register('points_to_currency_rate', { 
                  required: 'Vui lòng nhập giá trị quy đổi',
                  min: { value: 1, message: 'Giá trị tối thiểu là 1 VNĐ' }
                })}
                error={!!errors.points_to_currency_rate}
                placeholder="VD: 10" 
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-[#202224]/60">
                VNĐ
              </span>
            </div>
            {errors.points_to_currency_rate && <p className="text-xs text-red-500 font-bold">{errors.points_to_currency_rate.message}</p>}
            <p className="text-xs text-[#202224]/50 font-medium mt-1">
              Số tiền VNĐ được giảm trừ tương ứng với 1 điểm (VD: Tỷ lệ là 10đ, dùng 100 điểm = giảm 1,000đ).
            </p>
          </div>
        </div>

        <div className="space-y-6 bg-white p-8 rounded-3xl border border-[#E0E0E0] shadow-sm">
          <h3 className="text-xl font-bold text-[#202224]">Giới hạn sử dụng</h3>
          
          <div className="space-y-2">
            <label className="text-sm font-bold text-[#202224] block">
              Số điểm tối đa được dùng (%) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Input 
                type="number"
                {...register('max_points_usage_per_order', { 
                  required: 'Vui lòng nhập giới hạn sử dụng',
                  min: { value: 0, message: 'Giá trị không âm' },
                  max: { value: 100, message: 'Giá trị tối đa 100%' }
                })}
                error={!!errors.max_points_usage_per_order}
                placeholder="VD: 50" 
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-[#202224]/60">
                %
              </span>
            </div>
            {errors.max_points_usage_per_order && <p className="text-xs text-red-500 font-bold">{errors.max_points_usage_per_order.message}</p>}
            <p className="text-xs text-[#202224]/50 font-medium mt-1">
              Phần trăm tối đa của giá trị đơn hàng có thể thanh toán bằng điểm.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
