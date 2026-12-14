'use client';

// hooks/use-product-list-navigation.ts
import React, { createContext, useCallback, useContext, useMemo, useTransition } from 'react';
import { ReadonlyURLSearchParams, usePathname, useRouter, useSearchParams } from 'next/navigation';

interface ProductListNavigationContextValue {
  searchParams: ReadonlyURLSearchParams;
  updateFilters: (updates: Record<string, string | number | boolean | null | undefined>) => void;
  resetAllFilters: () => void;
  isPending: boolean;
}

const ProductListNavigationContext = createContext<ProductListNavigationContextValue | null>(null);

function useProductListNavigationInternal(): ProductListNavigationContextValue {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const updateFilters = useCallback(
    (updates: Record<string, string | number | boolean | null | undefined>) => {
      const nextUpdates = { ...updates };
      const params = new URLSearchParams(searchParams.toString());
      let nextPathname = pathname;

      if ('category' in nextUpdates) {
        const cat = nextUpdates.category;
        if (cat && cat !== 'all') {
          nextPathname = `/categories/${cat}`;
        } else {
          nextPathname = '/products';
        }
        delete nextUpdates.category;
        params.delete('category');
      }

      Object.entries(nextUpdates).forEach(([key, value]) => {
        if (
          value === null ||
          value === undefined ||
          value === '' ||
          value === 'all' ||
          value === false
        ) {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      });

      // Reset page to 1 when filters change (unless page is specifically updated)
      if (!('page' in updates)) {
        params.delete('page');
      }

      const queryString = params.toString();
      const targetUrl = queryString ? `${nextPathname}?${queryString}` : nextPathname;
      startTransition(() => {
        router.push(targetUrl, { scroll: false });
      });
    },
    [pathname, router, searchParams],
  );

  const resetAllFilters = useCallback(() => {
    startTransition(() => {
      router.push(pathname, { scroll: false });
    });
  }, [pathname, router]);

  return useMemo(
    () => ({
      searchParams,
      updateFilters,
      resetAllFilters,
      isPending,
    }),
    [searchParams, updateFilters, resetAllFilters, isPending],
  );
}

export function ProductListNavigationProvider({ children }: { children: React.ReactNode }) {
  const value = useProductListNavigationInternal();
  return React.createElement(
    ProductListNavigationContext.Provider,
    { value },
    children,
  );
}

export function useProductListNavigation(): ProductListNavigationContextValue {
  const shared = useContext(ProductListNavigationContext);
  const fallback = useProductListNavigationInternal();
  return shared ?? fallback;
}
