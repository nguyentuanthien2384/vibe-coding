import React from 'react';
import CheckoutView from '@/components/checkout/CheckoutView';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Checkout | TechBite',
  description: 'Finalize your precision-curated tech collection.',
};

export default function CheckoutPage() {
  return (
    <main className="flex-1 pt-6 pb-12 px-4 lg:px-6 max-w-7xl mx-auto w-full">
      <header className="mb-6">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-1 text-on-surface">Checkout</h1>
        <p className="text-sm text-on-surface-variant font-medium">Finalize your precision-curated tech collection.</p>
      </header>

      <CheckoutView />
    </main>
  );
}

