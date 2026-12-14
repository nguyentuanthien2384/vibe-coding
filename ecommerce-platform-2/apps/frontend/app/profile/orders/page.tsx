import React from 'react';
import OrdersListContainer from '@/components/profile/OrdersListContainer';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Lịch sử đơn hàng | TechBite',
  description: 'Xem lại tất cả các đơn hàng bạn đã đặt tại TechBite.',
};

export default function OrdersPage() {
  return (
    <main className="flex-grow bg-surface min-h-screen">
      <OrdersListContainer />
    </main>
  );
}
