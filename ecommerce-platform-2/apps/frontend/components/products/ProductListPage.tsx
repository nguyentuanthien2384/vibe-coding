'use client';

import React, { useState, useTransition, useRef, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { HeaderBanner } from './HeaderBanner';
import { ProductCatalogLayout } from './ProductCatalogLayout';
import { FilterSidebar } from './FilterSidebar';
import { CatalogMain } from './CatalogMain';
import { CatalogToolbar } from './CatalogToolbar';
import { ProductGrid } from './ProductGrid';
import { Pagination } from '../ui/Pagination';
import { findCategoryById } from '@/lib/utils';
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
  initialCategoryId,
}: ProductListPageProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const page = Number(searchParams.get('page')) || 1;
  const sortBy = searchParams.get('sortBy') || 'createdAt-desc';
  const categoryParam = searchParams.get('category');
  const activeSearch =
    searchParams.get('search') || searchParams.get('q') || '';
  const selectedCategoryId = categoryParam
    ? Number(categoryParam)
    : initialCategoryId || null;

  const rawMinParam = searchParams.get('priceMin');
  const rawMaxParam = searchParams.get('priceMax');
  const initialMin =
    rawMinParam !== null && rawMinParam !== ''
      ? Number(rawMinParam)
      : meta.minPrice ?? 0;
  const initialMax =
    rawMaxParam !== null && rawMaxParam !== ''
      ? Number(rawMaxParam)
      : meta.maxPrice ?? 100000000;

  const [priceRange, setPriceRange] = useState({
    min: initialMin,
    max: initialMax,
  });

  useEffect(() => {
    setPriceRange({
      min: initialMin,
      max: initialMax,
    });
  }, [initialMin, initialMax]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const updateUrlParams = (updates: Record<string, string | number | null>) => {
    const current = new URLSearchParams(Array.from(searchParams.entries()));
    let targetPath = basePath;

    Object.entries(updates).forEach(([key, value]) => {
      if (key === 'category' && value !== null) {
        const cat = findCategoryById(categories, Number(value));
        if (cat) {
          targetPath = `/category/${cat.slug}`;
          current.delete('category');
          current.delete('priceMin');
          current.delete('priceMax');
          return;
        }
      }

      if (key === 'category' && value === null) {
        targetPath = '/products';
        current.delete('category');
        current.delete('priceMin');
        current.delete('priceMax');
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

  const handlePriceChange = (r: { min: number; max: number }) => {
    setPriceRange(r);

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      if (r.min <= r.max) {
        updateUrlParams({ priceMin: r.min, priceMax: r.max, page: 1 });
      }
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
            {activeSearch && (
              <div className="flex items-center justify-between bg-surface-container-low px-4 py-3 rounded-xl mb-4 border border-outline-variant/15">
                <span className="text-sm text-on-surface">
                  Kết quả tìm kiếm cho:{' '}
                  <strong className="text-primary">&ldquo;{activeSearch}&rdquo;</strong>
                </span>
                <button
                  type="button"
                  onClick={() => updateUrlParams({ search: null, q: null, page: 1 })}
                  className="text-xs font-bold text-on-surface-variant hover:text-primary transition-colors"
                >
                  Xóa tìm kiếm ×
                </button>
              </div>
            )}

            <CatalogToolbar
              isSidebarOpen={isSidebarOpen}
              onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
              sortBy={sortBy}
              onChangeSort={(val) => updateUrlParams({ sortBy: val, page: 1 })}
              totalProducts={meta.totalItems}
              currentPage={meta.currentPage || page}
              itemsPerPage={meta.itemsPerPage || 12}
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
