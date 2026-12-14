import { Product } from '@/lib/types';
import { ProductCard } from '@/components/ui/ProductCard';
import Link from 'next/link';

interface RelatedProductsProps {
  products: Product[];
}

export const RelatedProducts = ({ products }: RelatedProductsProps) => {
  if (!products || products.length === 0) return null;

  return (
    <div className="mt-32 w-full">
      <div className="flex items-end justify-between mb-10">
        <div className="flex flex-col gap-1">
          <h3 className="text-[10px] font-black tracking-[0.2em] text-outline uppercase">Bộ sưu tập</h3>
          <h2 className="text-3xl font-black text-on-surface tracking-tight editorial-spacing">
            BẠN CÓ THỂ CŨNG THÍCH
          </h2>
        </div>
        <Link 
          href="/products" 
          className="text-secondary font-black text-sm flex items-center gap-1 hover:underline underline-offset-8 transition-all"
        >
          XEM TẤT CẢ 
          <span className="material-symbols-outlined text-sm font-black">arrow_forward</span>
        </Link>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
        {products.slice(0, 4).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};
