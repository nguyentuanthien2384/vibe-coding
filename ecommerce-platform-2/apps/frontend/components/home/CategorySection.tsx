import Image from 'next/image';
import Link from 'next/link';
import type { Category } from '@/lib/types';
import { getImageUrl } from '@/lib/utils';

export interface CategorySectionProps {
  categories: Category[];
}

// Color palette cycling for categories (Material Design 3 tokens)
const COLOR_CYCLE = [
  'bg-primary-fixed',
  'bg-secondary-fixed',
  'bg-tertiary-fixed',
  'bg-error-container',
];

const TEXT_COLOR_CYCLE = [
  'text-primary',
  'text-secondary',
  'text-tertiary',
  'text-error',
];

const HOVER_TEXT_COLOR_CYCLE = [
  'group-hover:text-primary',
  'group-hover:text-secondary',
  'group-hover:text-tertiary',
  'group-hover:text-error',
];

function resolveIcon(iconUrl: string | null): string {
  if (!iconUrl) return 'category';
  const decoded = iconUrl.replace(/^.*\//, '');
  return decoded || 'category';
}

const EmptyState = () => (
  <div className="col-span-full flex flex-col items-center justify-center py-12 gap-3 text-on-surface-variant">
    <span className="material-symbols-outlined text-4xl">category</span>
    <p className="font-semibold">Chưa có danh mục nào.</p>
  </div>
);

// Server Component — navigation dùng <Link>, không cần onClick
export const CategorySection = ({ categories }: CategorySectionProps) => {
  return (
    <section>
      <div className="flex items-end justify-between mb-4">
        <h2 className="text-lg md:text-xl font-bold text-on-surface tracking-tight">Danh Mục Cửa Hàng</h2>
        <div className="h-1 w-16 bg-primary rounded-full" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 md:gap-4">
        {categories.length === 0 ? (
          <EmptyState />
        ) : (
          categories.map((category, idx) => {
            const bgColor = COLOR_CYCLE[idx % COLOR_CYCLE.length];
            const textColor = TEXT_COLOR_CYCLE[idx % TEXT_COLOR_CYCLE.length];
            const hoverTextColor =
              HOVER_TEXT_COLOR_CYCLE[idx % HOVER_TEXT_COLOR_CYCLE.length];
            const icon = resolveIcon(category.iconUrl);

            return (
              <Link
                key={category.id}
                href={`/category/${category.slug}`}
                className="group bg-surface-container-lowest rounded-xl p-4 md:p-5 flex flex-col items-center justify-center hover:-translate-y-1 transition-all duration-300 shadow-sm hover:shadow-lg hover:shadow-primary/10 border border-transparent hover:border-primary/20"
              >
                <div className={`w-12 h-12 ${bgColor} rounded-full flex items-center justify-center transition-colors`}>
                  {category.iconUrl ? (
                    <div className="relative w-6 h-6">
                      <Image
                        src={getImageUrl(category.iconUrl)}
                        alt={category.name}
                        fill
                        className="object-contain"
                      />
                    </div>
                  ) : (
                    <span
                      className={`material-symbols-outlined text-2xl ${textColor}`}
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      {icon}
                    </span>
                  )}
                </div>
                <span className={`mt-2.5 text-sm font-bold text-on-surface transition-colors text-center ${hoverTextColor}`}>
                  {category.name}
                </span>
              </Link>
            );
          })
        )}
      </div>
    </section>
  );
};
