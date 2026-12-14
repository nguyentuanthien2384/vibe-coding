import React from 'react';
import { useCheckout } from '@/components/providers/CheckoutProvider';

const CouponSection: React.FC = () => {
  const {
    couponCode,
    setCouponCode,
    handleValidateCoupon,
    handleRemoveCoupon,
    couponResult,
  } = useCheckout();

  return (
    <div className="mb-6 pt-6 border-t border-outline-variant/10">
      <label className="block text-sm font-bold text-on-surface-variant uppercase tracking-wider mb-2">
        Mã giảm giá
      </label>
      <div className="flex gap-2 mb-3">
        <input
          className="flex-grow bg-surface-container-high border-none rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-secondary/20 transition-all placeholder:text-outline outline-none"
          placeholder="Nhập mã giảm giá"
          type="text"
          value={couponCode}
          onChange={(e) => setCouponCode(e.target.value)}
          aria-label="Promo Code"
        />
        <button
          type="button"
          className="bg-on-surface text-surface px-4 py-2 rounded-xl text-sm font-bold hover:opacity-90 transition-opacity"
          onClick={handleValidateCoupon}
        >
          Áp dụng
        </button>
      </div>
      {couponResult?.isValid && (
        <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg px-3 py-2">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-green-600 text-sm">
              sell
            </span>
            <span className="text-sm font-bold text-green-700 tracking-wide">
              {couponResult.code}
            </span>
            <span className="text-[10px] bg-green-600 text-white px-1.5 py-0.5 rounded uppercase font-bold">
              Đã áp dụng
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-green-700">
              -{Number(couponResult.discountAmount).toLocaleString('vi-VN')}đ
            </span>
            <button
              type="button"
              onClick={handleRemoveCoupon}
              className="text-xs text-red-600 hover:underline font-bold"
              aria-label="Gỡ mã giảm giá"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CouponSection;
