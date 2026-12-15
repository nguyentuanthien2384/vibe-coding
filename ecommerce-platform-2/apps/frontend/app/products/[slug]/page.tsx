import {
  fetchProductDetail,
  fetchProducts,
  fetchFeaturedProducts,
} from '@/lib/api';
import { ProductGallery } from '@/components/product-detail/ProductGallery';
import { ProductInfo } from '@/components/product-detail/ProductInfo';
import { RelatedProducts } from '@/components/product-detail/RelatedProducts';
import { notFound } from 'next/navigation';
import { RichTextDisplay } from '@/components/ui/RichTextDisplay';

interface PageProps {
  params: {
    slug: string;
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = params;

  let product;
  try {
    product = await fetchProductDetail(slug);
  } catch {
    notFound();
  }

  if (!product) {
    notFound();
  }

  let relatedProducts = [] as Awaited<ReturnType<typeof fetchFeaturedProducts>>;
  try {
    if (product.category?.slug) {
      const catProducts = await fetchProducts({
        categorySlug: product.category.slug,
        limit: 5,
      });
      relatedProducts = catProducts.data
        .filter((p) => p.id !== product.id)
        .slice(0, 4);
    }
    if (relatedProducts.length === 0) {
      const featured = await fetchFeaturedProducts(5);
      relatedProducts = featured.filter((p) => p.id !== product.id).slice(0, 4);
    }
  } catch {
    relatedProducts = [];
  }

  return (
    <main className="w-full max-w-7xl mx-auto px-4 lg:px-6 py-6 md:py-8 flex flex-col gap-10 md:gap-12">
      {/* Top Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
        <div className="lg:col-span-5">
          <ProductGallery
            primaryImage={product.imageUrl}
            galleryImages={product.galleryUrls || []}
          />
        </div>
        <div className="lg:col-span-7">
          <ProductInfo product={product} />
        </div>
      </div>

      {/* Detailed Description Section */}
      <section className="w-full">
        <div className="max-w-4xl mx-auto p-6 md:p-8 rounded-2xl bg-surface-container-lowest border border-outline-variant/15 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-secondary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />

          <div className="text-center mb-6 relative">
            <span className="text-secondary font-black tracking-[0.25em] uppercase text-[10px]">
              Thông tin chi tiết
            </span>
            <h2 className="text-xl md:text-2xl font-black mt-2 editorial-spacing tracking-tight">
              Đặc điểm nổi bật
            </h2>
            <div className="h-1 w-10 bg-primary mx-auto mt-3 rounded-full" />
          </div>

          <div className="prose prose-sm md:prose-base prose-zinc max-w-none text-on-surface-variant space-y-5 leading-relaxed">
            {product.shortDescription && (
              <div className="italic text-base text-on-surface/80 border-l-4 border-secondary pl-4">
                <RichTextDisplay content={product.shortDescription} />
              </div>
            )}

            <div className="space-y-4">
              <h3 className="text-lg font-black text-on-surface">
                Mô tả sản phẩm
              </h3>
              <div className="bg-surface-container-low p-5 rounded-xl border border-outline-variant/10">
                <RichTextDisplay content={product.longDescription} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Products */}
      <RelatedProducts products={relatedProducts} />
    </main>
  );
}
