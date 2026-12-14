import React from 'react';
import { useCheckout } from '@/components/providers/CheckoutProvider';

const CouponSection: React.FC = () => {
  const { couponCode, setCouponCode, handleValidateCoupon, couponResult } = useCheckout();

  return (
    <div className="mb-6 pt-6 border-t border-outline-variant/10">
      <label className="block text-sm font-bold text-on-surface-variant uppercase tracking-wider mb-2">
        Promo Code
      </label>
      <div className="flex gap-2 mb-3">
        <input
          className="flex-grow bg-surface-container-high border-none rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-secondary/20 transition-all placeholder:text-outline outline-none"
          placeholder="Enter code"
          type="text"
          value={couponCode}
          onChange={(e) => setCouponCode(e.target.value)}
          aria-label="Promo Code"
        />
        <button 
          className="bg-on-surface text-surface px-4 py-2 rounded-xl text-sm font-bold hover:opacity-90 transition-opacity"
          onClick={handleValidateCoupon}
        >
          Apply
        </button>
      </div>
      {couponResult?.isValid && (
        <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg px-3 py-2">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-green-600 text-sm">sell</span>
            <span className="text-sm font-bold text-green-700 tracking-wide">{couponResult.code}</span>
            <span className="text-[10px] bg-green-600 text-white px-1.5 py-0.5 rounded uppercase font-bold">
              Applied
            </span>
          </div>
          <span className="text-sm font-bold text-green-700">
            -{Number(couponResult.discountAmount).toLocaleString('vi-VN')}đ
          </span>
        </div>
      )}
    </div>
  );
};

export default CouponSection;

