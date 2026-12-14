import { ProductListPage } from '@/components/products/ProductListPage';
import { fetchProducts, fetchCategories, fetchBanners } from '@/lib/api';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';

// Next.js 14 searchParams type
type Props = {
  params: { slug: string };
  searchParams: { [key: string]: string | string[] | undefined };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const categories = await fetchCategories();
  const category = categories.find(c => c.slug === params.slug);
  
  if (!category) {
    return {
      title: 'Danh mục không tồn tại | TechBite',
    };
  }

  return {
    title: `${category.name} | TechBite`,
    description: `Khám phá các món ăn thuộc danh mục ${category.name} tại TechBite. Đặt hàng ngay để nhận ưu đãi hấp dẫn.`,
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = params;
  const page = Number(searchParams.page) || 1;
  const sortParam = searchParams.sortBy as string || 'createdAt-desc';
  const [sortBy, sortOrder] = sortParam.split('-');
  const minPrice = searchParams.priceMin ? Number(searchParams.priceMin) : undefined;
  const maxPrice = searchParams.priceMax ? Number(searchParams.priceMax) : undefined;

  const [categories, banners] = await Promise.all([
    fetchCategories(),
    fetchBanners('PRODUCT_LIST_TOP')
  ]);

  const category = categories.find(c => c.slug === slug);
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
    maxPrice 
  });

  return (
    <ProductListPage
      initialProducts={productsRes.data}
      meta={productsRes.meta}
      categories={categories}
      headerBanner={banners.length > 0 ? banners[0] : undefined}
      basePath={`/category/${slug}`}
      initialCategoryId={category.id}
    />
  );
}
