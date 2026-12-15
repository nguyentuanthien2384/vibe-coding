"use client";

import Image from 'next/image';
import Link from 'next/link';
import { Product } from '@/lib/types';
import { calculateDiscount, formatPrice, getImageUrl } from '@/lib/utils';
import { useCart } from '../providers/CartProvider';

export const ProductCard = ({ product }: { product: Product }) => {
  const { addItem } = useCart();
  const basePrice = Number(product.price);
  const salePrice =
    product.salePrice != null ? Number(product.salePrice) : null;
  const hasSale =
    salePrice !== null && salePrice > 0 && salePrice < basePrice;
  const discountBadge = calculateDiscount(basePrice, salePrice);
  const isOutOfStock = Number(product.stock) <= 0;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (isOutOfStock) return;
    await addItem(product.id, 1);
  };

  return (
    <div
      className={`group bg-surface-container-lowest rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-outline-variant/10 ${
        isOutOfStock ? 'opacity-75 grayscale-[40%]' : ''
      }`}
    >
      <Link
        href={`/products/${product.slug}`}
        className="block relative overflow-hidden aspect-[5/4] bg-gray-100"
      >
        <Image
          src={getImageUrl(product.imageUrl)}
          alt={product.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {isOutOfStock ? (
          <span className="absolute top-2.5 left-2.5 bg-gray-500 text-white px-2 py-0.5 text-[10px] font-black uppercase rounded-full shadow-md z-10">
            Out of Stock
          </span>
        ) : (
          discountBadge && (
            <span className="absolute top-2.5 right-2.5 bg-tertiary text-on-tertiary px-2 py-0.5 text-[10px] font-black uppercase rounded-full shadow-md shadow-tertiary/30 z-10">
              {discountBadge}
            </span>
          )
        )}
        <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </Link>
      <div className="p-3.5 flex flex-col gap-2">
        <Link href={`/products/${product.slug}`}>
          <h3 className="text-sm font-bold text-on-surface line-clamp-2 min-h-[2.4rem] leading-snug group-hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>
        <div className="flex items-baseline gap-2">
          <p className="text-tertiary font-black text-base md:text-lg">
            {formatPrice(hasSale ? salePrice : basePrice)}
          </p>
          {hasSale && (
            <p className="text-on-surface-variant text-xs line-through decoration-2">
              {formatPrice(basePrice)}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className="mt-1 w-full py-2 bg-primary text-on-primary rounded-lg font-bold text-xs uppercase tracking-wider hover:bg-primary-container hover:scale-[1.02] active:scale-95 transition-all shadow-md shadow-primary/10 flex items-center justify-center gap-1.5 disabled:bg-gray-400 disabled:hover:scale-100 disabled:cursor-not-allowed"
        >
          <span className="material-symbols-outlined text-sm">
            {isOutOfStock ? 'inventory_2' : 'shopping_cart'}
          </span>
          {isOutOfStock ? 'Hết hàng' : 'Thêm vào giỏ'}
        </button>
      </div>
    </div>
  );
};
