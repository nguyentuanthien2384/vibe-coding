import React from 'react';
import AddressContainer from '@/components/profile/AddressContainer';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Địa chỉ nhận hàng | TechBite',
  description: 'Quản lý các địa chỉ nhận hàng của bạn tại TechBite.',
};

export default function AddressPage() {
  return (
    <main className="flex-grow bg-surface min-h-screen">
      <AddressContainer />
    </main>
  );
}
