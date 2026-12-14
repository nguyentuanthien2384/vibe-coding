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
    <div className="flex flex-col gap-8 lg:sticky lg:top-32">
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
      <div className="flex flex-col gap-4">
        <h1 className="text-4xl md:text-5xl font-black text-on-surface leading-[1.1] tracking-tight editorial-spacing">
          {product.name}
        </h1>

        <div className="flex items-center gap-4 mt-2">
          <span className="text-tertiary font-black text-4xl md:text-5xl">
            {formatPrice(hasSale ? salePrice : basePrice)}
          </span>
          {hasSale && (
            <div className="flex flex-col">
              <span className="text-outline line-through text-lg font-medium">
                {formatPrice(basePrice)}
              </span>
              {discountPercentage > 0 && (
                <span className="text-tertiary text-sm font-black">
                  TIẾT KIỆM {discountPercentage}%
                </span>
              )}
            </div>
          )}
        </div>

        <div className="text-on-surface-variant text-lg leading-relaxed max-w-xl">
          <RichTextDisplay
            content={
              product.shortDescription ||
              'Sản phẩm cao cấp được tuyển chọn kỹ lưỡng, mang lại trải nghiệm tuyệt vời cho người dùng.'
            }
          />
        </div>
      </div>

      {/* Value Props */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex items-center gap-3 p-4 bg-surface-container-low rounded-2xl border border-outline-variant/5">
          <span className="material-symbols-outlined text-primary font-black">
            verified
          </span>
          <span className="text-sm font-bold">Chất lượng kiểm định Pro</span>
        </div>
        <div className="flex items-center gap-3 p-4 bg-surface-container-low rounded-2xl border border-outline-variant/5">
          <span className="material-symbols-outlined text-primary font-black">
            eco
          </span>
          <span className="text-sm font-bold">Cam kết chính hãng 100%</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-surface-variant/20">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className="flex-1 bg-primary text-white py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:bg-primary-container active:scale-95 transition-all shadow-xl shadow-primary/20 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          <span className="material-symbols-outlined font-black">
            add_shopping_cart
          </span>
          {isOutOfStock ? 'HẾT HÀNG' : 'THÊM VÀO GIỎ'}
        </button>
        <button
          type="button"
          onClick={handleBuyNow}
          disabled={isBuyingNow || isOutOfStock}
          className="flex-1 bg-zinc-900 text-white py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:bg-zinc-800 active:scale-95 transition-all shadow-xl shadow-zinc-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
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
      <div className="pt-8 flex justify-between items-center border-t border-surface-variant/20">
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
