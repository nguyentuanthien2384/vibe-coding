import React from 'react';
import { SidebarToggleButton } from '../ui/SidebarToggleButton';
import { SortSelect } from '../ui/SortSelect';
import { CatalogToolbarProps } from './types';

export const CatalogToolbar = ({
  isSidebarOpen,
  onToggleSidebar,
  sortBy,
  onChangeSort,
  totalProducts,
  currentPage,
  itemsPerPage,
}: CatalogToolbarProps) => {
  const start =
    totalProducts === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const end = Math.min(currentPage * itemsPerPage, totalProducts);

  return (
    <div className="flex flex-col sm:flex-row justify-between items-center bg-surface p-4 rounded-xl mb-6 shadow-sm border border-outline-variant/10 gap-4">
      <div className="flex items-center gap-4 w-full sm:w-auto">
        <SidebarToggleButton isOpen={isSidebarOpen} onToggle={onToggleSidebar} />
        <span className="text-on-surface-variant text-sm font-medium">
          {totalProducts === 0
            ? 'Không có sản phẩm nào'
            : `Hiển thị ${start} - ${end} của ${totalProducts} sản phẩm`}
        </span>
      </div>
      <div className="w-full sm:w-auto flex justify-end">
        <SortSelect value={sortBy} onChange={onChangeSort} />
      </div>
    </div>
  );
};
