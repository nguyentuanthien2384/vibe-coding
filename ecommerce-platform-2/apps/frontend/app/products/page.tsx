import { Suspense } from 'react';
import { ProductListPage } from '@/components/products/ProductListPage';
import { fetchProducts, fetchCategories, fetchBanners } from '@/lib/api';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Thực đơn món ngon | TechBite',
  description:
    'Trải nghiệm tinh hoa ẩm thực được tuyển chọn bởi các chuyên gia TechBite. Đặt hàng ngay hôm nay giảm đến 50%.',
};

type Props = {
  searchParams: { [key: string]: string | string[] | undefined };
};

const VALID_SORT_BY = new Set(['createdAt', 'price', 'featured']);
const VALID_SORT_ORDER = new Set(['asc', 'desc']);

function parsePositiveNumber(val: string | string[] | undefined): number | undefined {
  if (typeof val !== 'string' || val.trim() === '') return undefined;
  const num = Number(val);
  return Number.isFinite(num) && num >= 0 ? num : undefined;
}

export default async function ProductsPage({ searchParams }: Props) {
  const rawPage = parsePositiveNumber(searchParams.page);
  const page = rawPage && rawPage >= 1 ? Math.floor(rawPage) : 1;

  const sortParam =
    typeof searchParams.sortBy === 'string'
      ? searchParams.sortBy
      : 'createdAt-desc';
  const [rawSortBy, rawSortOrder] = sortParam.split('-');
  const sortBy = VALID_SORT_BY.has(rawSortBy) ? rawSortBy : 'createdAt';
  const sortOrder = VALID_SORT_ORDER.has(rawSortOrder) ? rawSortOrder : 'desc';

  const categoryId = parsePositiveNumber(searchParams.category);
  const minPrice = parsePositiveNumber(searchParams.priceMin);
  const maxPrice = parsePositiveNumber(searchParams.priceMax);
  const search =
    typeof searchParams.search === 'string'
      ? searchParams.search
      : typeof searchParams.q === 'string'
        ? searchParams.q
        : undefined;

  const [productsRes, categories, banners] = await Promise.all([
    fetchProducts({
      page,
      limit: 12,
      sortBy,
      sortOrder,
      categoryId,
      minPrice,
      maxPrice,
      search,
    }),
    fetchCategories(),
    fetchBanners('PRODUCT_LIST_TOP'),
  ]);

  return (
    <Suspense fallback={<div className="min-h-screen bg-surface" />}>
      <ProductListPage
        initialProducts={productsRes.data}
        meta={productsRes.meta}
        categories={categories}
        headerBanner={banners.length > 0 ? banners[0] : undefined}
      />
    </Suspense>
  );
}
