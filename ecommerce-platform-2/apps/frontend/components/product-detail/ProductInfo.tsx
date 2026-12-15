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

  const basePrice = Number(product.price);
  const salePrice =
    product.salePrice != null ? Number(product.salePrice) : null;
  const hasSale =
    salePrice !== null && salePrice > 0 && salePrice < basePrice;
  const discountPercentage = hasSale
    ? Math.round(((basePrice - salePrice) / basePrice) * 100)
    : 0;
  const isOutOfStock = Number(product.stock) <= 0;

  const handleAddToCart = async () => {
    if (isOutOfStock) return;
    await addItem(product.id, 1);
  };

  const handleBuyNow = async () => {
    if (isBuyingNow || isOutOfStock) return;
    setIsBuyingNow(true);
    try {
      const ok = await addItem(product.id, 1);
      if (ok) {
        closeCart();
        router.push('/checkout');
      }
    } finally {
      setIsBuyingNow(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 lg:sticky lg:top-20">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-[10px] text-outline uppercase font-black tracking-widest">
        <Link href="/products" className="hover:text-secondary">
          Shop
        </Link>
        <span className="material-symbols-outlined text-[10px]">
          chevron_right
        </span>
        {product.category ? (
          <Link
            href={`/category/${product.category.slug}`}
            className="text-secondary hover:underline underline-offset-4 transition-all"
          >
            {product.category.name}
          </Link>
        ) : (
          <span className="text-secondary">Sản phẩm</span>
        )}

        <span className="material-symbols-outlined text-[10px]">
          chevron_right
        </span>
        <span className="text-on-surface">Chi tiết</span>
      </nav>

      {/* Title & Price */}
      <div className="flex flex-col gap-3">
        <h1 className="text-2xl md:text-3xl font-extrabold text-on-surface leading-tight tracking-tight editorial-spacing">
          {product.name}
        </h1>

        <div className="flex items-center gap-3 mt-1">
          <span className="text-tertiary font-black text-2xl md:text-3xl">
            {formatPrice(hasSale ? salePrice : basePrice)}
          </span>
          {hasSale && (
            <div className="flex flex-col">
              <span className="text-outline line-through text-sm font-medium">
                {formatPrice(basePrice)}
              </span>
              {discountPercentage > 0 && (
                <span className="text-tertiary text-xs font-black">
                  TIẾT KIỆM {discountPercentage}%
                </span>
              )}
            </div>
          )}
        </div>

        <div className="text-on-surface-variant text-sm leading-relaxed max-w-xl">
          <RichTextDisplay
            content={
              product.shortDescription ||
              'Sản phẩm cao cấp được tuyển chọn kỹ lưỡng, mang lại trải nghiệm tuyệt vời cho người dùng.'
            }
          />
        </div>
      </div>

      {/* Value Props */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex items-center gap-2.5 p-2.5 bg-surface-container-low rounded-xl border border-outline-variant/5">
          <span className="material-symbols-outlined text-primary text-[18px] font-black">
            verified
          </span>
          <span className="text-xs font-semibold">Chất lượng kiểm định Pro</span>
        </div>
        <div className="flex items-center gap-2.5 p-2.5 bg-surface-container-low rounded-xl border border-outline-variant/5">
          <span className="material-symbols-outlined text-primary text-[18px] font-black">
            eco
          </span>
          <span className="text-xs font-semibold">Cam kết chính hãng 100%</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 pt-3 border-t border-surface-variant/20">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className="flex-1 bg-primary text-white py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-primary-container active:scale-95 transition-all shadow-lg shadow-primary/20 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          <span className="material-symbols-outlined text-[18px] font-black">
            add_shopping_cart
          </span>
          {isOutOfStock ? 'HẾT HÀNG' : 'THÊM VÀO GIỎ'}
        </button>
        <button
          type="button"
          onClick={handleBuyNow}
          disabled={isBuyingNow || isOutOfStock}
          className="flex-1 bg-zinc-900 text-white py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-zinc-800 active:scale-95 transition-all shadow-lg shadow-zinc-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isBuyingNow ? (
            <>
              <span className="material-symbols-outlined animate-spin text-base">
                progress_activity
              </span>
              XỬ LÝ...
            </>
          ) : (
            'MUA NGAY'
          )}
        </button>
      </div>

      {/* Stats */}
      <div className="pt-4 flex justify-between items-center border-t border-surface-variant/20">
        <div className="flex flex-col">
          <span className="text-[10px] text-outline uppercase font-black tracking-widest mb-1">
            Tồn kho
          </span>
          <span className="text-sm font-black">
            {product.stock > 0 ? `${product.stock} sản phẩm` : 'Hết hàng'}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-[10px] text-outline uppercase font-black tracking-widest mb-1">
            Đã bán
          </span>
          <span className="text-sm font-black">
            {product.salesCount || 0}+ đã bán
          </span>
        </div>
      </div>
    </div>
  );
};
