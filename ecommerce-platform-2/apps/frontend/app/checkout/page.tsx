import React from 'react';
import CheckoutView from '@/components/checkout/CheckoutView';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Checkout | TechBite',
  description: 'Finalize your precision-curated tech collection.',
};

export default function CheckoutPage() {
  return (
    <main className="flex-1 pt-12 pb-24 px-6 md:px-12 max-w-7xl mx-auto w-full">
      <header className="mb-12">
        <h1 className="text-5xl font-extrabold tracking-tight mb-2 text-on-surface">Checkout</h1>
        <p className="text-on-surface-variant font-medium">Finalize your precision-curated tech collection.</p>
      </header>

      <CheckoutView />
    </main>
  );
}

