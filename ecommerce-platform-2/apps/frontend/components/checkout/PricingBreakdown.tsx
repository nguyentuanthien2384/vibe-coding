import React from 'react';
import { useCheckout } from '@/components/providers/CheckoutProvider';

const PricingBreakdown: React.FC = () => {
  const { pricing } = useCheckout();

  return (
    <div className="space-y-2 pt-4 text-sm border-t border-outline-variant/10">
      <div className="flex justify-between text-on-surface-variant">
        <span>Tạm tính</span>
        <span className="font-medium">{pricing.subtotal.toLocaleString('vi-VN')}đ</span>
      </div>
      <div className="flex justify-between text-on-surface-variant">
        <span>Phí vận chuyển</span>
        <span className="font-medium text-secondary">+{pricing.shippingFee.toLocaleString('vi-VN')}đ</span>
      </div>
      {pricing.discount > 0 && (
        <div className="flex justify-between text-on-surface-variant">
          <span>Giảm giá</span>
          <span className="font-medium text-primary">-{pricing.discount.toLocaleString('vi-VN')}đ</span>
        </div>
      )}
      {pricing.pointsDiscount > 0 && (
        <div className="flex justify-between text-on-surface-variant">
          <span>Trừ điểm tích lũy</span>
          <span className="font-medium text-[#A63D40]">-{pricing.pointsDiscount.toLocaleString('vi-VN')}đ</span>
        </div>
      )}
      <div className="flex justify-between items-end pt-3">
        <span className="font-bold text-base">Tổng cộng</span>
        <div className="text-right">
          <span className="text-2xl font-extrabold text-tertiary tracking-tighter">
            {pricing.total.toLocaleString('vi-VN')}đ
          </span>
          <p className="text-[10px] text-on-surface-variant opacity-50">Đã bao gồm thuế (nếu có)</p>
        </div>
      </div>
    </div>
  );
};

export default PricingBreakdown;

