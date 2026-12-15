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
    <section className="bg-surface-container-lowest rounded-2xl overflow-hidden px-6 md:px-10 py-6 md:py-8 flex flex-col-reverse md:flex-row items-center justify-between gap-6 md:gap-10">
      <div className="flex-1 text-center md:text-left">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-on-surface leading-tight">
          {titleParts.length > 1 ? (
            <>
              {titleParts[0]} - <span className="text-primary inline-block mt-1">{titleParts[1]}</span>
            </>
          ) : (
            title || 'Nạp Năng Lượng'
          )}
        </h1>
        {subtitle && (
          <p className="text-on-surface-variant text-sm md:text-base mt-3 max-w-md mx-auto md:mx-0">
            {subtitle}
          </p>
        )}
        <Link
          href={ctaHref}
          className="inline-block bg-primary text-on-primary rounded-full px-6 py-2.5 text-sm font-bold mt-5 hover:bg-primary-container hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/20"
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
          className="w-full max-w-[420px] max-h-[260px] md:max-h-[290px] h-auto object-contain rounded-xl shadow-lg transform md:rotate-2 hover:rotate-0 transition-transform duration-500"
        />
      </div>
    </section>
  );
};
