import React from 'react';
import type { Category } from '@/lib/types';

export interface FilterCategoryProps {
  categories: Category[];
  selectedCategoryId: number | null;
  onSelectCategory: (categoryId: number | null) => void;
}

export const FilterCategory = ({ categories, selectedCategoryId, onSelectCategory }: FilterCategoryProps) => {
  const countCategory = (c: any): number => {
    let sum = c._count?.products || 0;
    if (c.children && Array.isArray(c.children)) {
      sum += c.children.reduce((acc: number, child: any) => acc + countCategory(child), 0);
    }
    return sum;
  };

  const totalProducts = categories.reduce((total, cat) => total + countCategory(cat), 0);

  return (
    <div className="flex flex-col gap-3">
      <h3 className="font-bold text-on-surface text-lg">Danh mục</h3>
      <div className="flex flex-col gap-2">
        <label className="flex items-center justify-between cursor-pointer group">
          <div className="flex items-center gap-3">
            <input
              type="radio"
              checked={selectedCategoryId === null}
              onChange={() => onSelectCategory(null)}
              className="w-5 h-5 rounded-full border-outline-variant text-primary focus:ring-primary/20 cursor-pointer"
            />
            <span className={`transition-colors flex items-center gap-1.5 ${
              selectedCategoryId === null 
                ? 'text-primary font-bold' 
                : 'text-on-surface group-hover:text-primary font-medium'
            }`}>
              Tất cả món ăn
              <span className={selectedCategoryId === null ? 'text-sm text-primary/80 font-medium' : 'text-sm text-on-surface-variant/60 font-medium'}>
                ({totalProducts})
              </span>
            </span>
          </div>
        </label>
        
        {categories.map((category) => {
          const count = countCategory(category);

          return (
            <label key={category.id} className="flex items-center justify-between cursor-pointer group">
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  checked={selectedCategoryId === category.id}
                  onChange={() => onSelectCategory(category.id)}
                  className="w-5 h-5 rounded-full border-outline-variant text-primary focus:ring-primary/20 cursor-pointer"
                />
                <span className={`transition-colors flex items-center gap-1.5 ${
                  selectedCategoryId === category.id 
                    ? 'text-primary font-bold' 
                    : 'text-on-surface group-hover:text-primary font-medium'
                }`}>
                  {category.name}
                  <span className={selectedCategoryId === category.id ? 'text-sm text-primary/80 font-medium' : 'text-sm text-on-surface-variant/60 font-medium'}>
                    ({count})
                  </span>
                </span>
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
};
