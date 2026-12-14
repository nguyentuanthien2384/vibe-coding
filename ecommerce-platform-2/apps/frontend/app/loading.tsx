// Next.js App Router: loading.tsx tự động wrap page trong Suspense
// Hiển thị trong lúc async Server Component đang fetch data

import {
  HeroBannerSkeleton,
  CategorySectionSkeleton,
  FeaturedMenuSkeleton,
} from '@/components/home/HomeSkeleton';
import { SocialProofBanner } from '@/components/home/SocialProofBanner';

export default function HomeLoading() {
  return (
    <main className="flex-1 w-full max-w-7xl mx-auto px-4 lg:px-8 py-8 flex flex-col gap-12">
      <HeroBannerSkeleton />
      <SocialProofBanner />
      <CategorySectionSkeleton />
      <FeaturedMenuSkeleton />
    </main>
  );
}
