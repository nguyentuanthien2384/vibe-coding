import React from "react";
import type { Metadata } from "next";
import { CheckoutHeader } from "../../components/checkout/checkout-header";
import { CheckoutFooter } from "../../components/checkout/checkout-footer";
import { CheckoutContainer } from "../../components/checkout/checkout-container";
import { getPublicSettings } from "../../lib/settings";

export const metadata: Metadata = {
  title: "Thanh toán đơn hàng - TechBite",
  description:
    "Hoàn tất thanh toán đơn hàng TechBite nhanh chóng với VietQR Auto-Confirmation hoặc COD.",
};

export default async function CheckoutPage() {
  const { settings } = await getPublicSettings();
  const defaultShippingFee = Number(settings?.shipping?.defaultShippingFee ?? 30000);
  const freeShippingThreshold = Number(
    settings?.shipping?.freeShippingThreshold ?? 500000
  );
  const enableCod = settings?.payment?.enableCod ?? true;

  return (
    <div className="bg-gray-50 min-h-screen text-slate-900 flex flex-col">
      <CheckoutHeader currentStep={2} />
      <main className="flex-grow">
        <CheckoutContainer
          initialDefaultShippingFee={defaultShippingFee}
          initialFreeShippingThreshold={freeShippingThreshold}
          initialEnableCod={enableCod}
        />
      </main>
      <CheckoutFooter />
    </div>
  );
}
