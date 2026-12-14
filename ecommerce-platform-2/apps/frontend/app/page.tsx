import { HeroBanner } from '@/components/home/HeroBanner';
import { SocialProofBanner } from '@/components/home/SocialProofBanner';
import { CategorySection } from '@/components/home/CategorySection';
import { FeaturedMenu } from '@/components/home/FeaturedMenu';
import { fetchHomeBanners, fetchHomeCategories, fetchFeaturedProducts } from '@/lib/api';

// ─────────────────────────────────────────────────────────────
// HomePage — async Server Component (Next.js App Router)
// Data fetching xảy ra trên Server, không có 'use client'
// Loading: tự động qua app/loading.tsx (Suspense boundary)
// Error:   tự động qua app/error.tsx (Error boundary)
// ─────────────────────────────────────────────────────────────

export default async function HomePage() {
  // Parallel fetch trên server — Promise.all, không block lẫn nhau
  const [banners, categories, featuredProducts] = await Promise.all([
    fetchHomeBanners(),
    fetchHomeCategories(),
    fetchFeaturedProducts(8),
  ]);

  const activeBanner = banners[0] ?? null;

  return (
    <main className="flex-1 w-full max-w-7xl mx-auto px-4 lg:px-8 py-8 flex flex-col gap-12">
      <HeroBanner
        title={activeBanner?.title ?? 'Nạp Năng Lượng - Code Phê Hơn'}
        subtitle={
          activeBanner?.subtitle ??
          'Đặt đồ ăn vặt yêu thích, giao nhanh ngay tại bàn làm việc của bạn.'
        }
        imageUrl={activeBanner?.imageUrl}
        ctaText="Mua Ngay"
        ctaHref={activeBanner?.linkUrl || '/products'}
      />

      <SocialProofBanner />

      <CategorySection categories={categories} />

      <FeaturedMenu title="Sản Phẩm Nổi Bật" products={featuredProducts} />
    </main>
  );
}
