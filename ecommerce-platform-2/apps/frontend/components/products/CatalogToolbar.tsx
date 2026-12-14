import React from 'react';
import { SidebarToggleButton } from '../ui/SidebarToggleButton';
import { SortSelect } from '../ui/SortSelect';
import { CatalogToolbarProps } from './types';

export const CatalogToolbar = ({
  isSidebarOpen,
  onToggleSidebar,
  sortBy,
  onChangeSort,
  totalProducts
}: CatalogToolbarProps) => {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-center bg-surface p-4 rounded-xl mb-6 shadow-sm border border-outline-variant/10 gap-4">
      <div className="flex items-center gap-4 w-full sm:w-auto">
        <SidebarToggleButton isOpen={isSidebarOpen} onToggle={onToggleSidebar} />
        <span className="text-on-surface-variant text-sm font-medium">
          Hiển thị 1 - 16 của {totalProducts} món ăn
        </span>
      </div>
      <div className="w-full sm:w-auto flex justify-end">
        <SortSelect value={sortBy} onChange={onChangeSort} />
      </div>
    </div>
  );
};
