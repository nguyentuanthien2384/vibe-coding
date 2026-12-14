import { Suspense } from 'react';
import { ProductListPage } from '@/components/products/ProductListPage';
import { fetchProducts, fetchCategories, fetchBanners } from '@/lib/api';
import { findCategoryBySlug } from '@/lib/utils';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';

type Props = {
  params: { slug: string };
  searchParams: { [key: string]: string | string[] | undefined };
};

const VALID_SORT_BY = new Set(['createdAt', 'price', 'featured']);
const VALID_SORT_ORDER = new Set(['asc', 'desc']);

function parsePositiveNumber(val: string | string[] | undefined): number | undefined {
  if (typeof val !== 'string' || val.trim() === '') return undefined;
  const num = Number(val);
  return Number.isFinite(num) && num >= 0 ? num : undefined;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const categories = await fetchCategories();
    const category = findCategoryBySlug(categories, params.slug);

    if (!category) {
      return {
        title: 'Danh mục không tồn tại | TechBite',
      };
    }

    return {
      title: `${category.name} | TechBite`,
      description: `Khám phá các sản phẩm thuộc danh mục ${category.name} tại TechBite. Đặt hàng ngay để nhận ưu đãi hấp dẫn.`,
    };
  } catch {
    return {
      title: 'Danh mục sản phẩm | TechBite',
    };
  }
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = params;
  const rawPage = parsePositiveNumber(searchParams.page);
  const page = rawPage && rawPage >= 1 ? Math.floor(rawPage) : 1;

  const sortParam =
    typeof searchParams.sortBy === 'string'
      ? searchParams.sortBy
      : 'createdAt-desc';
  const [rawSortBy, rawSortOrder] = sortParam.split('-');
  const sortBy = VALID_SORT_BY.has(rawSortBy) ? rawSortBy : 'createdAt';
  const sortOrder = VALID_SORT_ORDER.has(rawSortOrder) ? rawSortOrder : 'desc';

  const minPrice = parsePositiveNumber(searchParams.priceMin);
  const maxPrice = parsePositiveNumber(searchParams.priceMax);
  const search =
    typeof searchParams.search === 'string'
      ? searchParams.search
      : typeof searchParams.q === 'string'
        ? searchParams.q
        : undefined;

  const [categories, banners] = await Promise.all([
    fetchCategories(),
    fetchBanners('PRODUCT_LIST_TOP'),
  ]);

  const category = findCategoryBySlug(categories, slug);
  if (!category) {
    notFound();
  }

  const productsRes = await fetchProducts({
    page,
    limit: 12,
    sortBy,
    sortOrder,
    categorySlug: slug,
    minPrice,
    maxPrice,
    search,
  });

  return (
    <Suspense fallback={<div className="min-h-screen bg-surface" />}>
      <ProductListPage
        initialProducts={productsRes.data}
        meta={productsRes.meta}
        categories={categories}
        headerBanner={banners.length > 0 ? banners[0] : undefined}
        basePath={`/category/${slug}`}
        initialCategoryId={category.id}
      />
    </Suspense>
  );
}
