import { fetchProductDetail, fetchFeaturedProducts } from '@/lib/api';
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

  try {
    const product = await fetchProductDetail(slug);
    
    if (!product) {
      return notFound();
    }

    const featuredProducts = await fetchFeaturedProducts(4);

    return (
      <main className="w-full max-w-7xl mx-auto px-4 lg:px-8 py-16 flex flex-col gap-32">
        {/* Top Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24">
          <ProductGallery 
            primaryImage={product.imageUrl} 
            galleryImages={product.galleryUrls || []} 
          />
          <ProductInfo product={product} />
        </div>

        {/* Detailed Description Section (from mockup) */}
        <section className="w-full">
          <div className="max-w-4xl mx-auto p-12 md:p-20 rounded-[3rem] bg-surface-container-lowest border border-outline-variant/15 shadow-sm relative overflow-hidden">
            {/* Background Accent */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-secondary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
            
            <div className="text-center mb-16 relative">
              <span className="text-secondary font-black tracking-[0.3em] uppercase text-[10px]">Behind the Craft</span>
              <h2 className="text-4xl md:text-5xl font-black mt-4 editorial-spacing tracking-tight">
                Precision Design Story
              </h2>
              <div className="h-1.5 w-12 bg-primary mx-auto mt-6 rounded-full" />
            </div>

            <div className="prose prose-zinc max-w-none text-on-surface-variant space-y-8 leading-relaxed text-lg">
              <div className="italic text-xl text-on-surface/80 border-l-4 border-secondary pl-6">
                {product.shortDescription ? (
                  <RichTextDisplay content={product.shortDescription} />
                ) : (
                  "Mọi chi tiết đều được chăm chút tỉ mỉ để tạo ra sự hoàn hảo."
                )}
              </div>
              
              <div className="grid md:grid-cols-2 gap-8 my-12">
                <div className="bg-surface-container-low p-8 rounded-[2rem] border border-outline-variant/10 hover:shadow-lg transition-all duration-500 group">
                  <span className="material-symbols-outlined text-secondary text-3xl mb-4 block group-hover:scale-110 transition-transform">precision_manufacturing</span>
                  <h4 className="text-on-surface font-black text-xl mb-3">Chế tác thủ công</h4>
                  <p className="text-sm opacity-80 leading-relaxed">
                    Từng sản phẩm được kiểm tra qua 12 bước quy chuẩn để đảm bảo độ bền và tính thẩm mỹ cao nhất trước khi đến tay bạn.
                  </p>
                </div>
                <div className="bg-surface-container-low p-8 rounded-[2rem] border border-outline-variant/10 hover:shadow-lg transition-all duration-500 group">
                  <span className="material-symbols-outlined text-secondary text-3xl mb-4 block group-hover:scale-110 transition-transform">eco</span>
                  <h4 className="text-on-surface font-black text-xl mb-3">Bền vững & Thân thiện</h4>
                  <p className="text-sm opacity-80 leading-relaxed">
                    Chúng tôi cam kết sử dụng 100% vật liệu tái chế và quy trình sản xuất giảm thiểu tối đa lượng khí thải carbon.
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                <h3 className="text-2xl font-black text-on-surface">Chi tiết kỹ thuật</h3>
                <div className="bg-surface-container-low p-8 rounded-3xl border border-outline-variant/10">
                  <RichTextDisplay content={product.longDescription} />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Related Products */}
        <RelatedProducts products={featuredProducts} />
      </main>
    );
  } catch (error) {
    console.error('Error loading product detail:', error);
    return notFound();
  }
}
