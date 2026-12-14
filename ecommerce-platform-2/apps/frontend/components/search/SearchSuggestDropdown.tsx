"use client";

import Image from "next/image";
import Link from "next/link";
import { SearchSuggestProduct } from "@/lib/types";
import { formatPrice, getImageUrl } from "@/lib/utils";

interface SearchSuggestDropdownProps {
  items: SearchSuggestProduct[];
  isLoading: boolean;
  onSeeAll: () => void;
  onItemClick: () => void;
}

export const SearchSuggestDropdown = ({
  items,
  isLoading,
  onSeeAll,
  onItemClick,
}: SearchSuggestDropdownProps) => {
  if (isLoading) {
    return (
      <div className="absolute top-[calc(100%+8px)] left-0 right-0 z-[100] bg-white border border-gray-100 shadow-[0_20px_50px_rgba(0,0,0,0.15)] rounded-2xl p-4 overflow-hidden animate-pulse">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex items-center gap-4 py-3 border-b border-gray-50 last:border-0"
          >
            <div className="w-12 h-12 bg-gray-200 rounded-lg flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-gray-200 rounded w-3/4" />
              <div className="h-3 bg-gray-100 rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="absolute top-[calc(100%+8px)] left-0 right-0 z-[100] bg-white border border-gray-100 shadow-[0_20px_50px_rgba(0,0,0,0.15)] rounded-2xl p-10 overflow-hidden text-center">
        <span className="material-symbols-outlined text-4xl text-gray-300 mb-2">
          search_off
        </span>
        <p className="text-sm text-gray-500 font-medium">
          Không tìm thấy kết quả phù hợp
        </p>
      </div>
    );
  }

  return (
    <div className="absolute top-[calc(100%+8px)] left-0 right-0 z-[100] bg-white border border-gray-100 shadow-[0_20px_50px_rgba(0,0,0,0.15)] rounded-2xl overflow-hidden flex flex-col max-h-[70vh] sm:max-h-none overflow-y-auto">
      <div className="flex flex-col p-2 gap-1">
        {items.map((item) => {
          const basePrice = Number(item.price);
          const salePrice =
            item.salePrice != null ? Number(item.salePrice) : null;
          const hasSale =
            salePrice !== null && salePrice > 0 && salePrice < basePrice;

          return (
            <Link
              key={item.id}
              href={`/products/${item.slug}`}
              onClick={onItemClick}
              className="flex items-center gap-4 px-4 py-3 rounded-xl cursor-pointer hover:bg-surface-container-low transition-all group"
            >
              <div className="w-12 h-12 rounded-lg bg-surface-variant flex-shrink-0 overflow-hidden relative">
                <Image
                  src={getImageUrl(item.imageUrl)}
                  alt={item.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-on-surface group-hover:text-primary transition-colors truncate">
                  {item.name}
                </h4>
                {item.categoryName && (
                  <p className="text-xs text-on-surface-variant">
                    {item.categoryName}
                  </p>
                )}
              </div>
              <div className="text-right">
                <div className="text-sm font-black text-tertiary">
                  {formatPrice(hasSale ? salePrice : basePrice)}
                </div>
                {hasSale && (
                  <div className="text-[11px] text-on-surface-variant line-through">
                    {formatPrice(basePrice)}
                  </div>
                )}
              </div>
            </Link>
          );
        })}
      </div>

      <div className="px-4 py-3 bg-surface-container-low flex justify-center border-t border-outline-variant/20">
        <button
          type="button"
          onClick={onSeeAll}
          className="text-xs font-bold text-on-surface-variant uppercase tracking-widest flex items-center gap-1 hover:text-primary hover:gap-2 transition-all group"
        >
          Xem tất cả kết quả
          <span className="material-symbols-outlined text-xs">
            arrow_forward
          </span>
        </button>
      </div>
    </div>
  );
};
