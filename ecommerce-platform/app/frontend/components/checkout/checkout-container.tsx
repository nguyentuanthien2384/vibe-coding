"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "../../store/use-cart-store";
import { useAuthStore } from "../../store/use-auth-store";
import {
  AppliedVoucherData,
  MiniCartItemData,
  PaymentMethodType,
  QRPaymentInfo,
  ShippingAddressForm,
  ShippingMethodType,
} from "../../types/checkout";
import { CheckoutLayoutGrid } from "./checkout-layout-grid";
import { UserShippingSection } from "./shipping/user-shipping-section";
import { OrderSummarySection } from "./summary/order-summary-section";
import { CODConfirmationModal } from "./modals/cod-confirmation-modal";
import { QRPaymentModal } from "./modals/qr-payment-modal";

import { UserAddress } from "../../types/address.types";
import { getAddressesApi, createAddressApi } from "../../lib/addresses";
import { createOrderApi } from "../../lib/checkout";
import { API_BASE } from "../../lib/env";
import { showToast } from "../ui/toast";

interface CheckoutContainerProps {
  initialDefaultShippingFee?: number;
  initialFreeShippingThreshold?: number;
  initialEnableCod?: boolean;
}

export const CheckoutContainer: React.FC<CheckoutContainerProps> = ({
  initialDefaultShippingFee = 30000,
  initialFreeShippingThreshold = 500000,
  initialEnableCod = true,
}) => {
  const router = useRouter();
  const cartStore = useCartStore();
  const authStore = useAuthStore();

  const [mounted, setMounted] = useState(false);

  // Saved Addresses State
  const [savedAddresses, setSavedAddresses] = useState<UserAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | "NEW">("NEW");
  const [isAddressesLoading, setIsAddressesLoading] = useState(false);
  const [saveNewAddress, setSaveNewAddress] = useState(false);

  // Form State
  const [formData, setFormData] = useState<ShippingAddressForm>({
    fullName: "",
    email: "",
    phone: "",
    provinceCode: "79",
    provinceName: "TP. Hồ Chí Minh",
    districtCode: "760",
    districtName: "Quận 1",
    wardCode: "26734",
    wardName: "Phường Bến Nghé",
    detailAddress: "",
  });

  const [shippingConfig, setShippingConfig] = useState({
    defaultShippingFee: initialDefaultShippingFee,
    freeShippingThreshold: initialFreeShippingThreshold,
  });
  const [enableCod, setEnableCod] = useState(initialEnableCod);

  const [shippingMethod, setShippingMethod] =
    useState<ShippingMethodType>("STANDARD");
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethodType>("QR_CODE");
  const [orderNote, setOrderNote] = useState("");
  const [termsAgreed, setTermsAgreed] = useState(true);

  // Voucher State
  const [appliedVoucher, setAppliedVoucher] =
    useState<AppliedVoucherData | null>(null);

  // Loyalty Points State
  const [isUsingPoints, setIsUsingPoints] = useState(false);
  const [pointsToUse, setPointsToUse] = useState(0);
  const conversionRate = 1000;
  const availablePoints = authStore.user?.loyaltyPoints ?? 0;

  // Errors & Modals
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompletingCheckout, setIsCompletingCheckout] = useState(false);
  const [activeModal, setActiveModal] = useState<
    "NONE" | "COD_CONFIRM" | "QR_PAYMENT"
  >("NONE");

  const [currentOrderCode, setCurrentOrderCode] = useState("");
  const [qrInfo, setQrInfo] = useState<QRPaymentInfo | null>(null);

  // Auto-fill form khi user thay đổi & Fetch sổ địa chỉ nếu đã đăng nhập
  useEffect(() => {
    setMounted(true);
    if (!cartStore.isFetched && !cartStore.isLoading) {
      cartStore.fetchCart();
    }
  }, [cartStore]);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/v1/settings/public`)
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          payload: {
            data?: {
              shipping?: { defaultShippingFee?: number; freeShippingThreshold?: number };
              payment?: { enableCod?: boolean };
            };
          } | null
        ) => {
          if (!active || !payload?.data) return;
          const ship = payload.data.shipping;
          if (ship) {
            setShippingConfig({
              defaultShippingFee: Number(ship.defaultShippingFee ?? initialDefaultShippingFee),
              freeShippingThreshold: Number(
                ship.freeShippingThreshold ?? initialFreeShippingThreshold
              ),
            });
          }
          if (typeof payload.data.payment?.enableCod === "boolean") {
            setEnableCod(payload.data.payment.enableCod);
            if (!payload.data.payment.enableCod) {
              setPaymentMethod("QR_CODE");
            }
          }
        }
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [initialDefaultShippingFee, initialFreeShippingThreshold]);

  useEffect(() => {
    async function loadUserAddresses() {
      if (!authStore.user) return;
      try {
        setIsAddressesLoading(true);
        const addrs = await getAddressesApi();
        setSavedAddresses(addrs);

        if (addrs.length > 0) {
          // Ưu tiên chọn địa chỉ mặc định
          const defaultAddr = addrs.find((a) => a.isDefault) || addrs[0];
          setSelectedAddressId(defaultAddr.id);
          setFormData((prev) => ({
            ...prev,
            fullName: defaultAddr.recipientName,
            email: authStore.user?.email || prev.email,
            phone: defaultAddr.phone,
            provinceCode: defaultAddr.provinceCode,
            provinceName: defaultAddr.provinceName,
            districtCode: defaultAddr.districtCode,
            districtName: defaultAddr.districtName,
            wardCode: defaultAddr.wardCode,
            wardName: defaultAddr.wardName,
            detailAddress: defaultAddr.detailAddress,
          }));
        } else {
          setFormData((prev) => ({
            ...prev,
            fullName: authStore.user?.fullName || prev.fullName,
            email: authStore.user?.email || prev.email,
            phone: authStore.user?.phone || prev.phone,
          }));
        }
      } catch {
        // Fallback nhẹ nếu không lấy được sổ địa chỉ
      } finally {
        setIsAddressesLoading(false);
      }
    }

    loadUserAddresses();
  }, [authStore.user]);

  const handleSelectAddress = (id: number | "NEW") => {
    setSelectedAddressId(id);
    if (id === "NEW") {
      setFormData((prev) => ({
        ...prev,
        fullName: authStore.user?.fullName || "",
        email: authStore.user?.email || "",
        phone: authStore.user?.phone || "",
      }));
    } else {
      const target = savedAddresses.find((a) => a.id === id);
      if (target) {
        setFormData((prev) => ({
          ...prev,
          fullName: target.recipientName,
          email: authStore.user?.email || prev.email,
          phone: target.phone,
          provinceCode: target.provinceCode,
          provinceName: target.provinceName,
          districtCode: target.districtCode,
          districtName: target.districtName,
          wardCode: target.wardCode,
          wardName: target.wardName,
          detailAddress: target.detailAddress,
        }));
      }
    }
  };

  // Redirect nếu giỏ hàng trống — chỉ sau khi đã fetch xong VÀ không còn loading VÀ không phải đang hoàn tất checkout
  useEffect(() => {
    if (
      mounted &&
      !isCompletingCheckout &&
      cartStore.isFetched &&
      !cartStore.isLoading &&
      cartStore.items.length === 0
    ) {
      showToast({
        message: "Giỏ hàng của bạn đang trống! Vui lòng chọn sản phẩm trước khi thanh toán.",
        type: "error",
      });
      router.replace("/");
    }
  }, [
    mounted,
    isCompletingCheckout,
    cartStore.isFetched,
    cartStore.isLoading,
    cartStore.items.length,
    router,
  ]);

  // Compute Items - strictly from cartStore without mock fallback
  const items: MiniCartItemData[] = cartStore.items.map((it) => ({
    id: String(it.id),
    productId: String(it.productId),
    name: it.name,
    image: it.image || "",
    price: it.price,
    originalPrice: it.originalPrice ?? undefined,
    quantity: it.quantity,
  }));

  // Subtotal & Discount Calculation
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  // Shipping Fees (Synced with Admin Settings & Backend OrdersService)
  const isFreeStandard =
    shippingConfig.freeShippingThreshold > 0 &&
    subtotal >= shippingConfig.freeShippingThreshold;
  const standardFee = isFreeStandard ? 0 : shippingConfig.defaultShippingFee;
  const expressFee = shippingConfig.defaultShippingFee + 20000;
  const currentShippingFee =
    shippingMethod === "STANDARD" ? standardFee : expressFee;
  const discountAmount = appliedVoucher ? appliedVoucher.calculatedDiscount : 0;

  // Points Calculations
  const payableBeforePoints = Math.max(0, subtotal + currentShippingFee - discountAmount);
  const maxPointsCanUse = Math.min(
    availablePoints,
    Math.floor(payableBeforePoints / conversionRate)
  );
  const actualPointsToUse = isUsingPoints ? Math.min(maxPointsCanUse, pointsToUse) : 0;
  const pointsDiscount = actualPointsToUse * conversionRate;
  const total = Math.max(0, payableBeforePoints - pointsDiscount);
  const estimatedPointsEarn = Math.max(0, Math.floor(subtotal * 0.01 / conversionRate * 10));

  const handleFieldChange = (
    field: keyof ShippingAddressForm,
    value: string
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validateForm = () => {
    const errs: Record<string, string> = {};
    if (!formData.fullName.trim()) errs.fullName = "Vui lòng nhập Họ và tên";
    if (!formData.phone.trim()) {
      errs.phone = "Vui lòng nhập Số điện thoại";
    } else if (!/^[0-9]{9,11}$/.test(formData.phone.trim())) {
      errs.phone = "Số điện thoại không hợp lệ (9-11 chữ số)";
    }
    if (!formData.email.trim()) {
      errs.email = "Vui lòng nhập Email";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errs.email = "Email không hợp lệ";
    }
    if (!formData.detailAddress.trim()) {
      errs.detailAddress = "Vui lòng nhập địa chỉ giao hàng cụ thể";
    }
    if (!termsAgreed) {
      errs.terms = "Bạn cần đồng ý với điều khoản dịch vụ để tiếp tục";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmitOrder = async () => {
    if (!validateForm()) {
      showToast({
        message: "Vui lòng kiểm tra và điền đầy đủ thông tin giao hàng!",
        type: "error",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const orderRes = await createOrderApi({
        customerInfo: {
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
        },
        shippingAddress: {
          provinceName: formData.provinceName,
          districtName: formData.districtName,
          wardName: formData.wardName,
          detailAddress: formData.detailAddress,
        },
        shippingMethod,
        paymentMethod,
        voucherCode: appliedVoucher?.voucherCode,
        pointsToUse: actualPointsToUse > 0 ? actualPointsToUse : undefined,
        orderNote: orderNote || undefined,
      });

      setCurrentOrderCode(orderRes.orderCode);

      // Nếu chọn nhập địa chỉ mới và chọn "Lưu vào sổ địa chỉ"
      if (selectedAddressId === "NEW" && saveNewAddress && authStore.user) {
        createAddressApi({
          recipientName: formData.fullName,
          phone: formData.phone,
          provinceCode: formData.provinceCode,
          provinceName: formData.provinceName,
          districtCode: formData.districtCode,
          districtName: formData.districtName,
          wardCode: formData.wardCode,
          wardName: formData.wardName,
          detailAddress: formData.detailAddress,
        }).catch(() => {});
      }

      if (orderRes.paymentMethod === "COD") {
        setActiveModal("COD_CONFIRM");
      } else {
        if (orderRes.qrInfo) {
          setQrInfo(orderRes.qrInfo);
        } else {
          const fallbackQrUrl = `https://img.vietqr.io/image/MB-9999888899-compact2.png?amount=${orderRes.totalAmount}&addInfo=${encodeURIComponent(orderRes.orderCode)}&accountName=${encodeURIComponent("CTY TNHH TECHBITE VIETNAM")}`;
          setQrInfo({
            qrCodeUrl: fallbackQrUrl,
            bankName: "MB Bank",
            accountNo: "9999888899",
            accountName: "CTY TNHH TECHBITE VIETNAM",
            amount: orderRes.totalAmount,
            transferContent: orderRes.orderCode,
            expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
          });
        }
        setActiveModal("QR_PAYMENT");
      }
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Không thể khởi tạo đơn hàng. Vui lòng thử lại.";
      showToast({
        message: errorMessage,
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFinishSuccess = (finalCode?: string) => {
    setIsCompletingCheckout(true);
    setActiveModal("NONE");

    const orderCodeToUse = finalCode || currentOrderCode;

    // Clear cart in Zustand
    if (cartStore.items.length > 0) {
      cartStore.clearCart();
    }

    const successUrl = `/checkout/success?orderCode=${encodeURIComponent(
      orderCodeToUse
    )}&total=${total}&payment=${paymentMethod}`;

    window.location.href = successUrl;
  };

  return (
    <>
      <CheckoutLayoutGrid
        leftColumn={
          <UserShippingSection
            formData={formData}
            shippingMethod={shippingMethod}
            orderNote={orderNote}
            onChangeField={handleFieldChange}
            onShippingMethodChange={setShippingMethod}
            onOrderNoteChange={setOrderNote}
            termsAgreed={termsAgreed}
            onTermsAgreedChange={setTermsAgreed}
            termsError={errors.terms}
            errors={errors}
            standardFee={standardFee}
            expressFee={expressFee}
            savedAddresses={savedAddresses}
            selectedAddressId={selectedAddressId}
            onSelectAddress={handleSelectAddress}
            isAddressesLoading={isAddressesLoading}
            saveNewAddress={saveNewAddress}
            onSaveNewAddressChange={setSaveNewAddress}
          />
        }
        rightColumn={
          <OrderSummarySection
            items={items}
            subtotal={subtotal}
            shippingFee={currentShippingFee}
            discountAmount={discountAmount}
            total={total}
            appliedVoucher={appliedVoucher}
            onApplyVoucher={setAppliedVoucher}
            isAuthenticated={!!authStore.user}
            availablePoints={availablePoints}
            maxPointsCanUse={maxPointsCanUse}
            pointsToUse={actualPointsToUse}
            pointsDiscount={pointsDiscount}
            isUsingPoints={isUsingPoints}
            onToggleUsePoints={setIsUsingPoints}
            onPointsChange={setPointsToUse}
            estimatedPointsEarn={estimatedPointsEarn}
            conversionRate={conversionRate}
            paymentMethod={paymentMethod}
            onPaymentMethodChange={setPaymentMethod}
            enableCod={enableCod}
            onSubmitOrder={handleSubmitOrder}
            isSubmitting={isSubmitting}
          />
        }
      />

      {/* Modals */}
      <CODConfirmationModal
        isOpen={activeModal === "COD_CONFIRM"}
        orderCode={currentOrderCode}
        totalAmount={total}
        onConfirm={() => handleFinishSuccess(currentOrderCode)}
        onClose={() => setActiveModal("NONE")}
      />

      {qrInfo && (
        <QRPaymentModal
          isOpen={activeModal === "QR_PAYMENT"}
          orderCode={currentOrderCode}
          qrInfo={qrInfo}
          onClose={() => setActiveModal("NONE")}
          onPaymentSuccess={() => handleFinishSuccess(currentOrderCode)}
        />
      )}
    </>
  );
};
