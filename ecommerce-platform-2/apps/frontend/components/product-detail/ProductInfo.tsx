'use client';

import { ProductDetail } from '@/lib/types';
import { formatPrice } from '@/lib/utils';
import { useCart } from '../providers/CartProvider';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Link from 'next/link';
import { RichTextDisplay } from '../ui/RichTextDisplay';

interface ProductInfoProps {
  product: ProductDetail;
}

export const ProductInfo = ({ product }: ProductInfoProps) => {

  const { addItem, closeCart } = useCart();
  const router = useRouter();
  const [isBuyingNow, setIsBuyingNow] = useState(false);

  const discountPercentage = product.salePrice
    ? Math.round(((product.price - product.salePrice) / product.price) * 100)
    : 0;

  const handleAddToCart = async () => {
    await addItem(product.id, 1);
  };

  const handleBuyNow = async () => {
    if (isBuyingNow) return;
    setIsBuyingNow(true);
    try {
      await addItem(product.id, 1);
      closeCart(); // Ensure drawer is closed before navigation
      router.push('/checkout');
    } finally {
      setIsBuyingNow(false);
    }
  };



  return (
    <div className="flex flex-col gap-8 lg:sticky lg:top-32">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-[10px] text-outline uppercase font-black tracking-widest">
        <span>Shop</span>
        <span className="material-symbols-outlined text-[10px]">chevron_right</span>
        {product.category ? (
          <Link href={`/category/${product.category.slug}`} className="text-secondary hover:underline underline-offset-4 transition-all">
            {product.category.name}
          </Link>
        ) : (
          <span className="text-secondary">Sản phẩm</span>
        )}

        <span className="material-symbols-outlined text-[10px]">chevron_right</span>
        <span className="text-on-surface">Chi tiết</span>
      </nav>

      {/* Title & Price */}
      <div className="flex flex-col gap-4">
        <h1 className="text-4xl md:text-5xl font-black text-on-surface leading-[1.1] tracking-tight editorial-spacing">
          {product.name} <span className="text-secondary opacity-80">(Premium Edition)</span>
        </h1>

        <div className="flex items-center gap-4 mt-2">
          <span className="text-[#ff8c42] font-black text-4xl md:text-5xl">
            {formatPrice(product.salePrice || product.price)}
          </span>
          {product.salePrice && (
            <div className="flex flex-col">
              <span className="text-outline line-through text-lg font-medium">
                {formatPrice(product.price)}
              </span>
              <span className="text-[#A63D40] text-sm font-black">
                TIẾT KIỆM {discountPercentage}%
              </span>
            </div>
          )}
        </div>

        <div className="text-on-surface-variant text-lg leading-relaxed max-w-xl">
          <RichTextDisplay content={product.shortDescription || 'Sản phẩm cao cấp được tuyển chọn kỹ lưỡng, mang lại trải nghiệm tuyệt vời cho người dùng.'} />
        </div>
      </div>

      {/* Value Props */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex items-center gap-3 p-4 bg-surface-container-low rounded-2xl border border-outline-variant/5">
          <span className="material-symbols-outlined text-[#ff8c42] font-black">verified</span>
          <span className="text-sm font-bold">Chất lượng kiểm định Pro</span>
        </div>
        <div className="flex items-center gap-3 p-4 bg-surface-container-low rounded-2xl border border-outline-variant/5">
          <span className="material-symbols-outlined text-[#ff8c42] font-black">eco</span>
          <span className="text-sm font-bold">100% Nguyên liệu sạch</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-surface-variant/20">
        <button
          onClick={handleAddToCart}
          className="flex-1 bg-[#ff8c42] text-white py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:opacity-90 active:scale-95 transition-all shadow-xl shadow-[#ff8c42]/20"
        >
          <span className="material-symbols-outlined font-black">add_shopping_cart</span>
          THÊM VÀO GIỎ
        </button>
        <button
          onClick={handleBuyNow}
          disabled={isBuyingNow || product.stock === 0}
          className="flex-1 bg-zinc-900 text-white py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:bg-zinc-800 active:scale-95 transition-all shadow-xl shadow-zinc-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isBuyingNow ? (
            <>
              <span className="material-symbols-outlined animate-spin text-base">progress_activity</span>
              XỬ LÝ...
            </>
          ) : 'MUA NGAY'}
        </button>

      </div>

      {/* Stats */}
      <div className="pt-8 flex justify-between items-center border-t border-surface-variant/20">
        <div className="flex flex-col">
          <span className="text-[10px] text-outline uppercase font-black tracking-widest mb-1">Stock</span>
          <span className="text-sm font-black">{product.stock > 0 ? `${product.stock} sản phẩm` : 'Hết hàng'}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] text-outline uppercase font-black tracking-widest mb-1">Sales</span>
          <span className="text-sm font-black">{product.salesCount || 0}+ đã bán</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] text-outline uppercase font-black tracking-widest mb-1">Rating</span>
          <span className="text-sm font-black flex items-center gap-1">4.9 <span className="material-symbols-outlined text-xs text-yellow-500 font-black">star</span></span>
        </div>
      </div>
    </div>
  );
};
