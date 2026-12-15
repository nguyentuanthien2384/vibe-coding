import React from 'react';
import Link from 'next/link';
import Button from '@/components/ui/Button';

export default function OrderSuccessPage({ searchParams }: { searchParams: { orderCode?: string } }) {
  return (
    <main className="flex-1 flex flex-col items-center justify-center py-12 px-6 text-center">
      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-5">
        <span className="material-symbols-outlined text-green-600 text-4xl">check_circle</span>
      </div>
      
      <h1 className="text-2xl font-extrabold mb-2">Đặt hàng thành công!</h1>
      <p className="text-sm text-on-surface-variant max-w-md mx-auto mb-6">
        Cảm ơn bạn đã tin tưởng TechBite. Đơn hàng của bạn đã được tiếp nhận và đang trong quá trình xử lý.
      </p>
      
      <div className="bg-surface-container-lowest p-4 rounded-2xl border border-outline-variant/10 inline-block mb-8">
        <p className="text-xs text-on-surface-variant uppercase tracking-widest font-bold mb-1">Mã đơn hàng</p>
        <p className="text-xl font-mono font-bold text-secondary">{searchParams.orderCode || 'N/A'}</p>
      </div>
      
      <div className="flex flex-col sm:flex-row gap-3">
        <Link href="/profile/orders">
          <Button variant="secondary" className="px-6">Xem đơn hàng</Button>
        </Link>
        <Link href="/products">
          <Button variant="primary" className="bg-[#ff8c42] hover:bg-[#c04400] text-white px-6">Tiếp tục mua sắm</Button>
        </Link>
      </div>
    </main>
  );
}
