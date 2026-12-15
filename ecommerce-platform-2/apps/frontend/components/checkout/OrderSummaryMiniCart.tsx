import React from 'react';
import Image from 'next/image';
import { useCart } from '@/components/providers/CartProvider';

import { getImageUrl } from '@/lib/utils';

const OrderSummaryMiniCart: React.FC = () => {
  const { items } = useCart();

  return (
    <div className="space-y-3 mb-4">
      {items.map((item) => (
        <div key={item.id} className="flex gap-3 items-center">
          <div className="w-14 h-14 bg-surface-container rounded-xl overflow-hidden flex-shrink-0 relative">
            <Image 
              src={getImageUrl(item.imageUrl)} 
              alt={item.name} 
              fill
              sizes="56px"
              className="object-cover"
            />
          </div>
          <div className="flex-grow min-w-0">
            <h4 className="text-sm font-bold text-on-surface leading-tight line-clamp-1">{item.name}</h4>
            <div className="flex justify-between items-center mt-1">
              <span className="text-xs font-medium text-on-surface-variant">Số lượng: {item.quantity}</span>
              <span className="text-sm font-bold text-on-surface">
                {(
                  item.salePrice != null &&
                  Number(item.salePrice) > 0 &&
                  Number(item.salePrice) < Number(item.price)
                    ? Number(item.salePrice)
                    : Number(item.price)
                ).toLocaleString('vi-VN')}đ
              </span>
            </div>
          </div>
        </div>
      ))}
      {items.length === 0 && (
        <div className="text-center py-4 text-on-surface-variant">
          Giỏ hàng đang trống
        </div>
      )}
    </div>
  );
};

export default OrderSummaryMiniCart;

