import React from 'react';
import type { Category } from '@/lib/types';

export interface FilterCategoryProps {
  categories: Category[];
  selectedCategoryId: number | null;
  onSelectCategory: (categoryId: number | null) => void;
}

function countCategory(c: Category): number {
  let sum = c._count?.products || 0;
  if (c.children && Array.isArray(c.children)) {
    sum += c.children.reduce((acc, child) => acc + countCategory(child), 0);
  }
  return sum;
}

export const FilterCategory = ({
  categories,
  selectedCategoryId,
  onSelectCategory,
}: FilterCategoryProps) => {
  const totalProducts = categories.reduce(
    (total, cat) => total + countCategory(cat),
    0,
  );

  const renderCategoryItem = (category: Category, depth = 0): React.ReactNode => {
    const count = countCategory(category);
    const isSelected = selectedCategoryId === category.id;

    return (
      <React.Fragment key={category.id}>
        <label
          className="flex items-center justify-between cursor-pointer group"
          style={{ paddingLeft: `${depth * 18}px` }}
        >
          <div className="flex items-center gap-3">
            <input
              type="radio"
              checked={isSelected}
              onChange={() => onSelectCategory(category.id)}
              className="w-4 h-4 rounded-full border-outline-variant text-primary focus:ring-primary/20 cursor-pointer"
            />
            <span
              className={`transition-colors flex items-center gap-1.5 ${
                depth > 0 ? 'text-sm' : ''
              } ${
                isSelected
                  ? 'text-primary font-bold'
                  : 'text-on-surface group-hover:text-primary font-medium'
              }`}
            >
              {category.name}
              <span
                className={
                  isSelected
                    ? 'text-xs text-primary/80 font-medium'
                    : 'text-xs text-on-surface-variant/60 font-medium'
                }
              >
                ({count})
              </span>
            </span>
          </div>
        </label>
        {category.children?.map((child) => renderCategoryItem(child, depth + 1))}
      </React.Fragment>
    );
  };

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
              className="w-4 h-4 rounded-full border-outline-variant text-primary focus:ring-primary/20 cursor-pointer"
            />
            <span
              className={`transition-colors flex items-center gap-1.5 ${
                selectedCategoryId === null
                  ? 'text-primary font-bold'
                  : 'text-on-surface group-hover:text-primary font-medium'
              }`}
            >
              Tất cả sản phẩm
              <span
                className={
                  selectedCategoryId === null
                    ? 'text-xs text-primary/80 font-medium'
                    : 'text-xs text-on-surface-variant/60 font-medium'
                }
              >
                ({totalProducts})
              </span>
            </span>
          </div>
        </label>

        {categories.map((category) => renderCategoryItem(category, 0))}
      </div>
    </div>
  );
};
