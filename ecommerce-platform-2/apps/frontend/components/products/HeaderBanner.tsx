import Image from 'next/image';
import Link from 'next/link';
import type { Banner } from '@/lib/types';
import { getImageUrl } from '@/lib/utils';

interface HeaderBannerProps {
  banner?: Banner;
}

export const HeaderBanner = ({ banner }: HeaderBannerProps) => {
  const title = banner?.title ?? 'Mỹ Vị Nhân Gian';
  const subtitle =
    banner?.subtitle ??
    'Trải nghiệm tinh hoa ẩm thực được tuyển chọn bởi các chuyên gia TechBite.';
  const imageUrl = banner
    ? getImageUrl(banner.imageUrl)
    : 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=2070&auto=format&fit=crop';

  const content = (
    <div className="relative w-full h-[300px] md:h-[400px] overflow-hidden rounded-3xl mb-12 group">
      <Image
        src={imageUrl}
        alt={title}
        fill
        className="object-cover transition-transform duration-700 group-hover:scale-105"
        priority
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent flex flex-col justify-center p-12 md:p-24">
        <h1 className="text-4xl md:text-6xl font-black text-white mb-4 leading-tight">
          {title}
        </h1>
        <p className="text-lg md:text-xl text-white/90 max-w-xl">
          {subtitle}
        </p>
      </div>
    </div>
  );

  if (banner?.linkUrl) {
    return <Link href={banner.linkUrl}>{content}</Link>;
  }

  return content;
};
