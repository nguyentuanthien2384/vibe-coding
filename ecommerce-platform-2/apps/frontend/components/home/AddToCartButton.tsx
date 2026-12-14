'use client';

interface AddToCartButtonProps {
  productId: number;
  className?: string;
}

export const AddToCartButton = ({ productId, className }: AddToCartButtonProps) => {
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // TODO: Dispatch to Zustand cart store (Phase 2 — Cart Integration)
    console.log('Add to cart:', productId);
  };

  return (
    <button
      onClick={handleClick}
      className={`py-3 bg-primary text-on-primary rounded-lg font-bold text-sm hover:scale-105 active:scale-95 transition-all shadow-md shadow-primary/10 ${className}`}
    >
      Thêm vào giỏ
    </button>
  );
};
