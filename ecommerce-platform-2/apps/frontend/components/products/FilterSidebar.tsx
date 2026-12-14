import React from 'react';
import { FilterCategory } from '../ui/FilterCategory';
import { PriceRangeSlider } from '../ui/PriceRangeSlider';
import type { Category } from '@/lib/types';

export interface FilterSidebarProps {
  isOpen: boolean;
  categories: Category[];
  selectedCategoryId: number | null;
  onSelectCategory: (categoryId: number | null) => void;
  priceRange: { min: number; max: number };
  onChangePriceRange: (range: { min: number; max: number }) => void;
}

export const FilterSidebar = ({
  isOpen,
  categories,
  selectedCategoryId,
  onSelectCategory,
  priceRange,
  onChangePriceRange
}: FilterSidebarProps) => {
  if (!isOpen) return null;

  return (
    <div className="w-full md:w-64 lg:w-72 flex-shrink-0 flex flex-col gap-8 bg-surface p-6 rounded-2xl border border-outline-variant/10">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-black text-on-surface">Bộ lọc tìm kiếm</h2>
        <div className="h-1 w-12 bg-primary rounded-full mt-1"></div>
      </div>
      <FilterCategory
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={onSelectCategory}
      />
      <div className="h-px w-full bg-outline-variant/20 -my-2"></div>
      <PriceRangeSlider
        priceRange={priceRange}
        onChangePriceRange={onChangePriceRange}
      />
      
      <div className="bg-surface-container rounded-xl p-4 mt-4">
        <h4 className="font-bold text-primary mb-1">Đặc quyền Member</h4>
        <p className="text-sm text-on-surface-variant">Miễn phí giao hàng cho đơn từ 200k</p>
      </div>
    </div>
  );
};
