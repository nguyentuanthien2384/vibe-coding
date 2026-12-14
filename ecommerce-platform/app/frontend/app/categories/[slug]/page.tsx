import type { Metadata } from 'next';
import { cache } from 'react';
import { notFound, redirect } from 'next/navigation';
import {
  getFilterMeta,
  getProductsList,
  getPromotionBanners,
} from '@/lib/product-list';
import { apiFetch, ApiResponse } from '@/lib/api';
import ProductListHeroBanner from '@/components/product-list/product-list-hero-banner';
import ProductListSection from '@/components/product-list/product-list-section';
import { StorefrontShell } from '@/components/layout/storefront-shell';
import { ProductsPageSearchParams, ProductSortOption } from '@/types/product-list';

interface PageProps {
  params: Promise<{ slug: string }> | { slug: string };
  searchParams: Promise<ProductsPageSearchParams> | ProductsPageSearchParams;
}

const getDirectCategoryBySlug = cache(async (slug: string) => {
  try {
    const res = await apiFetch<ApiResponse<{ id: number; name: string; slug: string }>>(
      `/api/v1/categories/${encodeURIComponent(slug)}`,
      { next: { revalidate: 60 } },
    );
    return res?.data ?? null;
  } catch {
    return null;
  }
});

const KNOWN_CATEGORIES: Record<string, string> = {
  'combo-deadline': 'Combo Deadline 💻',
  'do-an-vat': 'Đồ Ăn Vặt 🍟',
  'nuoc-uong': 'Nước Uống 🧃',
  'trai-cay-to': 'Trái Cây Tô 🍓',
  'tra-sua': 'Trà Sữa 🧋',
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;

  if (slug === 'khuyen-mai' || slug === 'promotions') {
    return {
      title: 'Khuyến Mãi Hot - TechBite | Nạp năng lượng cho lập trình viên',
    };
  }

  const filterMeta = await getFilterMeta();
  let category = filterMeta.categories.find((c) => c.slug === slug);

  if (!category && slug !== 'all') {
    const directCat = await getDirectCategoryBySlug(slug);
    if (directCat) {
      category = {
        id: String(directCat.id),
        name: directCat.name,
        slug: directCat.slug,
        count: 0,
      };
    }
  }

  if (!category && KNOWN_CATEGORIES[slug]) {
    category = {
      id: slug,
      name: KNOWN_CATEGORIES[slug],
      slug,
      count: 0,
    };
  }

  if (!category || slug === 'all') {
    return {
      title: 'Danh mục sản phẩm - TechBite',
    };
  }

  return {
    title: `${category.name} - Thực Đơn TechBite | Nạp năng lượng cho lập trình viên`,
    description: `Khám phá các món ăn, đồ uống thuộc danh mục ${category.name} dành riêng cho anh em thức khuya code. Giảm giá đến 25% mỗi ngày!`,
  };
}

export default async function CategoryProductsPage({ params, searchParams }: PageProps) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;

  if (slug === 'khuyen-mai' || slug === 'promotions') {
    redirect('/products?sort=featured');
  }
  const resolvedSearchParams = await searchParams;

  const minPrice = resolvedSearchParams.minPrice ? parseFloat(resolvedSearchParams.minPrice) : undefined;
  const maxPrice = resolvedSearchParams.maxPrice ? parseFloat(resolvedSearchParams.maxPrice) : undefined;
  const inStockOnly = resolvedSearchParams.inStock === 'true';
  const sortOption = (resolvedSearchParams.sort as ProductSortOption) || 'featured';
  const page = resolvedSearchParams.page ? parseInt(resolvedSearchParams.page, 10) : 1;
  const search = resolvedSearchParams.q || resolvedSearchParams.search;

  // Fetch filter metadata and promotion banners concurrently
  const [initialFilterMeta, bannersData] = await Promise.all([
    getFilterMeta(),
    getPromotionBanners(),
  ]);
  let filterMeta = initialFilterMeta;

  // Validate category existence (deduped if generateMetadata already looked it up)
  let currentCategory = filterMeta.categories.find((c) => c.slug === slug);
  if (!currentCategory && slug !== 'all') {
    const directCat = await getDirectCategoryBySlug(slug);
    if (directCat) {
      currentCategory = {
        id: String(directCat.id),
        name: directCat.name,
        slug: directCat.slug,
        count: 0,
      };
      filterMeta = {
        ...filterMeta,
        categories: [...filterMeta.categories, currentCategory],
      };
    }
  }

  // Fallback an toàn cho các danh mục tiêu chuẩn (như combo-deadline, do-an-vat, ...)
  if (!currentCategory && KNOWN_CATEGORIES[slug]) {
    currentCategory = {
      id: slug,
      name: KNOWN_CATEGORIES[slug],
      slug,
      count: 0,
    };
    filterMeta = {
      ...filterMeta,
      categories: [...filterMeta.categories, currentCategory],
    };
  }

  if (!currentCategory || slug === 'all') {
    notFound();
  }

  const categoryMap = new Map<string, number>();
  filterMeta.categories.forEach((cat) => {
    if (cat.slug !== 'all') {
      const numId = parseInt(cat.id, 10);
      if (!isNaN(numId)) {
        categoryMap.set(cat.slug, numId);
      }
    }
  });

  const productsData = await getProductsList(
    {
      categorySlug: slug,
      minPrice,
      maxPrice,
      inStock: inStockOnly,
      sort: sortOption,
      page,
      limit: 12,
      search,
    },
    categoryMap,
  );

  return (
    <StorefrontShell>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10 space-y-8">
        {/* Hero Banner */}
        <div className="w-full rounded-2xl overflow-hidden shadow-md">
          <ProductListHeroBanner banners={bannersData.banners} />
        </div>

        {/* Product List Section (Sidebar + Toolbar + Grid + Pagination) */}
        <ProductListSection
          products={productsData.products}
          meta={productsData.meta}
          categories={filterMeta.categories}
          selectedCategory={slug}
          minPrice={minPrice}
          maxPrice={maxPrice}
          priceRange={filterMeta.priceRange}
          inStockOnly={inStockOnly}
          sortOption={sortOption}
        />
      </main>
    </StorefrontShell>
  );
}
