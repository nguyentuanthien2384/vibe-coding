import React from 'react';

export interface PriceRangeSliderProps {
  priceRange: { min: number; max: number };
  onChangePriceRange: (range: { min: number; max: number }) => void;
}

export const PriceRangeSlider = ({ priceRange, onChangePriceRange }: PriceRangeSliderProps) => {
  // Demo đơn giản, trong thực tế dùng thanh trượt đôi như rc-slider
  return (
    <div className="flex flex-col gap-3">
      <h3 className="font-bold text-on-surface text-lg">Khoảng giá (VNĐ)</h3>
      <div className="flex items-center gap-3">
        <input
          type="number"
          value={priceRange.min}
          onChange={(e) => onChangePriceRange({ ...priceRange, min: Number(e.target.value) })}
          className="w-full bg-surface-container-lowest text-on-surface px-3 py-2 rounded-lg border border-outline-variant/20 focus:outline-none focus:ring-2 focus:ring-primary/20"
          placeholder="Tối thiểu"
        />
        <span className="text-on-surface-variant">-</span>
        <input
          type="number"
          value={priceRange.max}
          onChange={(e) => onChangePriceRange({ ...priceRange, max: Number(e.target.value) })}
          className="w-full bg-surface-container-lowest text-on-surface px-3 py-2 rounded-lg border border-outline-variant/20 focus:outline-none focus:ring-2 focus:ring-primary/20"
          placeholder="Tối đa"
        />
      </div>
    </div>
  );
};
