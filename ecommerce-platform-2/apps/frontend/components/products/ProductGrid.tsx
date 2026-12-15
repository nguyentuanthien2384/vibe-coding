import React from 'react';
import { ProductCard } from '../ui/ProductCard';
import type { Product } from '@/lib/types';

export interface ProductGridProps {
  products: Product[];
  isLoading: boolean;
  isSidebarOpen: boolean;
}

export const ProductGrid = ({ products, isLoading, isSidebarOpen }: ProductGridProps) => {
  if (isLoading) {
    return (
      <div className={`grid grid-cols-2 md:grid-cols-3 ${isSidebarOpen ? 'lg:grid-cols-3 xl:grid-cols-4' : 'lg:grid-cols-4 xl:grid-cols-5'} gap-4`}>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="animate-pulse bg-surface-container rounded-xl w-full flex flex-col h-[300px] p-3">
            <div className="bg-outline-variant/20 w-full aspect-[5/4] rounded-lg mb-2"></div>
            <div className="h-4 bg-outline-variant/20 rounded w-3/4 mb-2"></div>
            <div className="h-5 bg-outline-variant/20 rounded w-1/2"></div>
            <div className="h-8 bg-outline-variant/20 rounded w-full mt-auto"></div>
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col flex-1 items-center justify-center py-14 text-on-surface-variant">
        <span className="material-symbols-outlined text-4xl mb-3">search_off</span>
        <h3 className="text-lg font-bold">Không tìm thấy món ăn nào</h3>
        <p className="text-sm">Vui lòng thử điều chỉnh lại bộ lọc.</p>
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-2 md:grid-cols-3 ${isSidebarOpen ? 'lg:grid-cols-3 xl:grid-cols-4' : 'lg:grid-cols-4 xl:grid-cols-5'} gap-4`}>
      {products.map(product => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
};
