'use client';

import React, { useEffect } from 'react';
import { useCheckout } from '@/components/providers/CheckoutProvider';

const PointsRedemptionSection: React.FC = () => {
  const { 
    userPoints, 
    isUsingPoints, 
    setIsUsingPoints, 
    pointsToUse, 
    setPointsToUse,
    pricing,
    pointToCurrencyRate,
    maxPointsUsagePercentage,
  } = useCheckout();

  const prePointsTotal = Math.max(0, pricing.subtotal + pricing.shippingFee - pricing.discount);
  const maxAllowedDiscount = prePointsTotal * (maxPointsUsagePercentage / 100);
  const maxPointsAllowed = Math.min(
    userPoints,
    Math.floor(maxAllowedDiscount / Math.max(1, pointToCurrencyRate))
  );

  useEffect(() => {
    if (isUsingPoints && pointsToUse === 0) {
      setPointsToUse(maxPointsAllowed);
    }
  }, [isUsingPoints, maxPointsAllowed, pointsToUse, setPointsToUse]);

  const handleToggle = () => {
    const newValue = !isUsingPoints;
    setIsUsingPoints(newValue);
    if (newValue) {
      setPointsToUse(maxPointsAllowed);
    } else {
      setPointsToUse(0);
    }
  };

  const handlePointsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value) || 0;
    if (val < 0) {
      setPointsToUse(0);
    } else if (val > maxPointsAllowed) {
      setPointsToUse(maxPointsAllowed);
    } else {
      setPointsToUse(val);
    }
  };

  if (userPoints <= 0) return null;

  return (
    <div className="bg-surface-container-lowest p-5 rounded-2xl shadow-sm border border-outline-variant/10">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[#ff8c42] text-xl">stars</span>
          <h3 className="text-sm font-bold text-on-surface">Điểm tích lũy</h3>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input 
            type="checkbox" 
            className="sr-only peer" 
            checked={isUsingPoints}
            onChange={handleToggle}
          />
          <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#ff8c42]"></div>
        </label>
      </div>

      <p className="text-xs sm:text-sm text-on-surface-variant font-medium mb-3">
        Bạn đang có <span className="text-[#ff8c42] font-bold">{userPoints.toLocaleString('vi-VN')}</span> điểm 
        (tương đương <span className="font-bold">{(userPoints * pointToCurrencyRate).toLocaleString('vi-VN')}đ</span>)
      </p>

      {isUsingPoints && (
        <div className="space-y-2.5 pt-3 border-t border-dashed border-outline-variant/30">
          <div className="flex items-center justify-between">
            <span className="text-xs text-on-surface-variant font-medium">Số điểm sử dụng</span>
            <span className="text-xs text-[#A63D40] font-bold">Tối đa ({maxPointsUsagePercentage}%): {maxPointsAllowed.toLocaleString('vi-VN')}</span>
          </div>
          <div className="relative">
            <input 
              type="number" 
              value={pointsToUse || ''} 
              onChange={handlePointsChange}
              className="w-full px-3.5 py-2 text-sm bg-surface-container-high rounded-xl border-none ring-0 focus:ring-2 focus:ring-[#ff8c42]/20 focus:bg-surface-container-lowest transition-all duration-300 outline-none placeholder:text-outline font-bold text-on-surface"
              placeholder="Nhập số điểm"
              max={maxPointsAllowed}
              min={0}
            />
            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-on-surface-variant">
              điểm
            </span>
          </div>
          <div className="flex justify-between items-center text-xs sm:text-sm">
            <span className="text-on-surface-variant font-medium">Giá trị giảm trừ:</span>
            <span className="font-bold text-[#A63D40]">-{(pointsToUse * pointToCurrencyRate).toLocaleString('vi-VN')}đ</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default PointsRedemptionSection;
