import React from 'react';
import OrderDetailContainer from '@/components/profile/OrderDetailContainer';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Chi tiết đơn hàng | TechBite',
  description: 'Xem thông tin chi tiết về đơn hàng của bạn.',
};

interface PageProps {
  params: {
    id: string;
  };
}

export default function OrderDetailPage({ params }: PageProps) {
  return (
    <main className="flex-grow bg-surface min-h-screen">
      <OrderDetailContainer id={params.id} />
    </main>
  );
}
