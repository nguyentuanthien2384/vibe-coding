'use client';

import React from 'react';
import CustomerInfoForm from './CustomerInfoForm';
import ShippingMethodSelector from './ShippingMethodSelector';
import OrderNotesInput from './OrderNotesInput';
import TermsAgreement from './TermsAgreement';
import OrderSummaryMiniCart from './OrderSummaryMiniCart';
import CouponSection from './CouponSection';
import PricingBreakdown from './PricingBreakdown';
import PaymentMethodSelector from './PaymentMethodSelector';
import PointsRedemptionSection from './PointsRedemptionSection';
import Button from '@/components/ui/Button';
import { CheckoutProvider, useCheckout } from '@/components/providers/CheckoutProvider';

const CheckoutContent = () => {
  const { placeOrder, isSubmitting, pricing } = useCheckout();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Information Cards */}
      <div className="lg:col-span-8 space-y-5">
        <CustomerInfoForm />
        <ShippingMethodSelector />
        <OrderNotesInput />
        <TermsAgreement />
      </div>

      {/* Right Column: Summary & Payment */}
      <aside className="lg:col-span-4 sticky top-20 space-y-5">
        {/* Points Redemption */}
        <PointsRedemptionSection />

        {/* Order Summary Card */}
        <section className="bg-surface-container-lowest p-5 rounded-2xl shadow-sm">
          <h2 className="text-base font-bold mb-4">Order Summary</h2>
          <OrderSummaryMiniCart />
          <CouponSection />
          <PricingBreakdown />
        </section>

        <PaymentMethodSelector />

        <div className="space-y-3">
          <Button 
            variant="primary" 
            className="w-full bg-[#ff8c42] hover:bg-[#c04400] text-white py-3 rounded-full text-sm font-bold shadow-lg shadow-orange-200/50 disabled:opacity-50"
            onClick={placeOrder}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Processing...' : 'Place Order'}
          </Button>
          <p className="text-center text-[10px] text-on-surface-variant px-4 leading-relaxed opacity-70">
            Secured with 256-bit SSL encryption.
          </p>
        </div>
      </aside>
    </div>
  );
};

export default function CheckoutView() {
  return (
    <CheckoutProvider>
      <CheckoutContent />
    </CheckoutProvider>
  );
}
