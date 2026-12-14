import React from 'react';
import Image from 'next/image';
import { useCart } from '@/components/providers/CartProvider';

import { getImageUrl } from '@/lib/utils';

const OrderSummaryMiniCart: React.FC = () => {
  const { items } = useCart();

  return (
    <div className="space-y-6 mb-8">
      {items.map((item) => (
        <div key={item.id} className="flex gap-4">
          <div className="w-20 h-20 bg-surface-container rounded-2xl overflow-hidden flex-shrink-0 relative">
            <Image 
              src={getImageUrl(item.imageUrl)} 
              alt={item.name} 
              fill
              sizes="80px"
              className="object-cover"
            />
          </div>
          <div className="flex-grow">
            <h4 className="font-bold text-on-surface leading-tight line-clamp-1">{item.name}</h4>
            <div className="flex justify-between items-center mt-1">
              <span className="text-sm font-medium text-on-surface-variant">Số lượng: {item.quantity}</span>
              <span className="font-bold text-on-surface">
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

