import React from 'react';

export interface PriceRangeSliderProps {
  priceRange: { min: number; max: number };
  onChangePriceRange: (range: { min: number; max: number }) => void;
}

export const PriceRangeSlider = ({
  priceRange,
  onChangePriceRange,
}: PriceRangeSliderProps) => {
  const handleMinChange = (raw: string) => {
    const parsed = raw === '' ? 0 : Math.max(0, Number(raw));
    if (!Number.isNaN(parsed)) {
      onChangePriceRange({ ...priceRange, min: parsed });
    }
  };

  const handleMaxChange = (raw: string) => {
    const parsed = raw === '' ? 100000000 : Math.max(0, Number(raw));
    if (!Number.isNaN(parsed)) {
      onChangePriceRange({ ...priceRange, max: parsed });
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-bold text-on-surface text-sm">Khoảng giá (VNĐ)</h3>
      <div className="flex items-center gap-2">
        <input
          type="number"
          min={0}
          value={priceRange.min}
          onChange={(e) => handleMinChange(e.target.value)}
          className="w-full bg-surface-container-lowest text-on-surface px-2.5 py-1.5 text-xs md:text-sm rounded-lg border border-outline-variant/20 focus:outline-none focus:ring-2 focus:ring-primary/20"
          placeholder="Tối thiểu"
        />
        <span className="text-on-surface-variant">-</span>
        <input
          type="number"
          min={0}
          value={priceRange.max}
          onChange={(e) => handleMaxChange(e.target.value)}
          className="w-full bg-surface-container-lowest text-on-surface px-2.5 py-1.5 text-xs md:text-sm rounded-lg border border-outline-variant/20 focus:outline-none focus:ring-2 focus:ring-primary/20"
          placeholder="Tối đa"
        />
      </div>
    </div>
  );
};
