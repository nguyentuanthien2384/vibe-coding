import { ProductListPage } from '@/components/products/ProductListPage';
import { fetchProducts, fetchCategories, fetchBanners } from '@/lib/api';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Thực đơn món ngon | TechBite',
  description: 'Trải nghiệm tinh hoa ẩm thực được tuyển chọn bởi các chuyên gia TechBite. Đặt hàng ngay hôm nay giảm đến 50%.',
};

// Next.js 14 searchParams type
type Props = {
  searchParams: { [key: string]: string | string[] | undefined };
};

export default async function ProductsPage({ searchParams }: Props) {
  const page = Number(searchParams.page) || 1;
  const sortParam = searchParams.sortBy as string || 'createdAt-desc';
  const [sortBy, sortOrder] = sortParam.split('-');
  const categoryId = searchParams.category ? Number(searchParams.category) : undefined;
  const minPrice = searchParams.priceMin ? Number(searchParams.priceMin) : undefined;
  const maxPrice = searchParams.priceMax ? Number(searchParams.priceMax) : undefined;

  const [productsRes, categories, banners] = await Promise.all([
    fetchProducts({ page, limit: 12, sortBy, sortOrder, categoryId, minPrice, maxPrice }),
    fetchCategories(),
    fetchBanners('PRODUCT_LIST_TOP')
  ]);

  return (
    <ProductListPage
      initialProducts={productsRes.data}
      meta={productsRes.meta}
      categories={categories}
      headerBanner={banners.length > 0 ? banners[0] : undefined}
    />
  );
}
