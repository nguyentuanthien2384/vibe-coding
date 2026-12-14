'use client';

import React, { useState, useTransition, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { HeaderBanner } from './HeaderBanner';
import { ProductCatalogLayout } from './ProductCatalogLayout';
import { FilterSidebar } from './FilterSidebar';
import { CatalogMain } from './CatalogMain';
import { CatalogToolbar } from './CatalogToolbar';
import { ProductGrid } from './ProductGrid';
import { Pagination } from '../ui/Pagination';
import type { Product, Category, ProductsMeta, Banner } from '@/lib/types';
interface ProductListPageProps {
  initialProducts: Product[];
  meta: ProductsMeta;
  categories: Category[];
  headerBanner?: Banner;
  basePath?: string;
  initialCategoryId?: number;
}

export const ProductListPage = ({ 
  initialProducts, 
  meta, 
  categories, 
  headerBanner, 
  basePath = '/products',
  initialCategoryId
}: ProductListPageProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const timerRef = useRef<NodeJS.Timeout>();
  
  // State from URL
  const page = Number(searchParams.get('page')) || 1;
  const sortBy = searchParams.get('sortBy') || 'createdAt';
  const categoryParam = searchParams.get('category');
  const selectedCategoryId = categoryParam ? Number(categoryParam) : (initialCategoryId || null);

  
  const initialMin = Number(searchParams.get('priceMin')) || meta.minPrice || 0;
  const initialMax = Number(searchParams.get('priceMax')) || meta.maxPrice || 100000000;

  const [priceRange, setPriceRange] = useState({ 
    min: initialMin, 
    max: initialMax 
  });

  React.useEffect(() => {
    setPriceRange({
      min: initialMin,
      max: initialMax
    });
  }, [initialMin, initialMax]);

  const updateUrlParams = (updates: Record<string, string | number | null>) => {
    const current = new URLSearchParams(Array.from(searchParams.entries()));
    
    let targetPath = basePath;

    Object.entries(updates).forEach(([key, value]) => {
      if (key === 'category' && value !== null) {
        const cat = categories.find(c => c.id === Number(value));
        if (cat) {
          targetPath = `/category/${cat.slug}`;
          current.delete('category'); // Remove from query if part of path
          return;
        }
      }
      
      if (key === 'category' && value === null) {
        targetPath = '/products';
        current.delete('category');
        return;
      }

      if (value === null || value === '') {
        current.delete(key);
      } else {
        current.set(key, String(value));
      }
    });

    const search = current.toString();
    const query = search ? `?${search}` : '';
    
    startTransition(() => {
      router.push(`${targetPath}${query}`, { scroll: false });
    });
  };

  const handleToggleCategory = (categoryId: number | null) => {
    updateUrlParams({ category: categoryId, page: 1 });
  };


  // Debounced price range function
  const handlePriceChange = (r: { min: number; max: number }) => {
    setPriceRange(r);
    
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    
    timerRef.current = setTimeout(() => {
      updateUrlParams({ priceMin: r.min, priceMax: r.max, page: 1 });
    }, 600);
  };


  return (
    <div className="min-h-screen bg-surface pb-16">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 pt-8">
        <HeaderBanner banner={headerBanner} />
      </div>
      
      <ProductCatalogLayout
        sidebarContent={
          <FilterSidebar
            isOpen={isSidebarOpen}
            categories={categories}
            selectedCategoryId={selectedCategoryId}
            onSelectCategory={handleToggleCategory}
            priceRange={priceRange}
            onChangePriceRange={handlePriceChange}
          />
        }
        mainContent={
          <CatalogMain>
            <CatalogToolbar
              isSidebarOpen={isSidebarOpen}
              onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
              sortBy={sortBy}
              onChangeSort={(val) => updateUrlParams({ sortBy: val, page: 1 })}
              totalProducts={meta.totalItems}
            />
            
            <ProductGrid
              products={initialProducts}
              isLoading={isPending}
              isSidebarOpen={isSidebarOpen}
            />
            
            {meta.totalPages > 1 && !isPending && (
              <Pagination
                currentPage={page}
                totalPages={meta.totalPages}
                onPageChange={(p) => {
                  updateUrlParams({ page: p });
                  window.scrollTo({ top: 300, behavior: 'smooth' });
                }}
              />
            )}
          </CatalogMain>
        }
      />
    </div>
  );
};
