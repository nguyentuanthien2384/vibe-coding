import Link from 'next/link';
import type { Product } from '@/lib/types';
import { ProductCard } from '@/components/ui/ProductCard';

export interface FeaturedMenuProps {
  title: string;
  products: Product[];
}

const EmptyState = () => (
  <div className="col-span-full flex flex-col items-center justify-center py-16 gap-4 text-on-surface-variant">
    <span className="material-symbols-outlined text-5xl" style={{ fontVariationSettings: "'FILL' 1" }}>
      inventory_2
    </span>
    <p className="text-lg font-semibold">Chưa có sản phẩm nổi bật</p>
    <p className="text-sm">Hãy quay lại sau nhé!</p>
  </div>
);

export const FeaturedMenu = ({ title, products }: FeaturedMenuProps) => {
  return (
    <section>
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl md:text-3xl font-black text-on-surface tracking-tight">{title}</h2>
        <Link
          className="text-primary font-bold text-sm uppercase hover:underline decoration-2 underline-offset-4 transition-all"
          href="/products"
        >
          Xem tất cả
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
        {products.length === 0 ? (
          <EmptyState />
        ) : (
          products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))
        )}
      </div>
    </section>
  );
};
