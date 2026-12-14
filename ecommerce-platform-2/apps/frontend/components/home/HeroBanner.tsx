import Image from 'next/image';
import Link from 'next/link';
import { getImageUrl } from '@/lib/utils';

export interface HeroBannerProps {
  title: string;
  subtitle: string;
  imageUrl?: string;
  ctaText?: string;
  ctaHref?: string;
}

// Server Component — CTA dùng <Link>, không cần onClick
export const HeroBanner = ({
  title,
  subtitle,
  imageUrl,
  ctaText = 'Mua Ngay',
  ctaHref = '/products',
}: HeroBannerProps) => {
  const titleParts = title.split(' - ');

  return (
    <section className="bg-surface-container-lowest rounded-2xl overflow-hidden px-8 py-12 flex flex-col-reverse md:flex-row items-center justify-between gap-12">
      <div className="flex-1 text-center md:text-left">
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-on-surface leading-tight py-4 md:py-6">
          {titleParts.length > 1 ? (
            <>
              {titleParts[0]} - <span className="text-primary inline-block mt-3">{titleParts[1]}</span>
            </>
          ) : (
            title || 'Nạp Năng Lượng'
          )}
        </h1>
        {subtitle && (
          <p className="text-on-surface-variant text-lg mt-6 max-w-lg">
            {subtitle}
          </p>
        )}
        <Link
          href={ctaHref}
          className="inline-block bg-primary text-on-primary rounded-full px-10 py-4 font-bold mt-10 hover:bg-primary-container hover:scale-105 active:scale-95 transition-all shadow-xl shadow-primary/20"
        >
          {ctaText}
        </Link>
      </div>
      <div className="flex-1 w-full flex items-center justify-center">
        <Image
          src={getImageUrl(imageUrl)}
          alt={title}
          width={600}
          height={400}
          className="w-full h-auto object-contain rounded-xl shadow-2xl transform md:rotate-2 hover:rotate-0 transition-transform duration-500"
        />
      </div>
    </section>
  );
};
