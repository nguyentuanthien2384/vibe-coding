import React from 'react';

export interface SortSelectProps {
  value: string;
  onChange: (value: string) => void;
}

export const SortSelect = ({ value, onChange }: SortSelectProps) => {
  return (
    <div className="flex items-center gap-2 text-xs md:text-sm">
      <span className="text-on-surface-variant">Sắp xếp:</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-surface-container-lowest text-on-surface px-2.5 py-1.5 text-xs md:text-sm rounded-lg border border-outline-variant/20 focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
      >
        <option value="createdAt-desc">Mới nhất</option>
        <option value="price-asc">Giá tăng dần</option>
        <option value="price-desc">Giá giảm dần</option>
        <option value="featured-desc">Nổi bật</option>
      </select>
    </div>
  );
};
