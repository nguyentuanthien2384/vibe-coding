"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useCart } from './CartProvider';
import { useAuth } from './AuthProvider';
import {
  ShippingMethod,
  CouponValidationResult,
  CreateOrderPayload,
  Address,
} from '@/lib/types';
import {
  fetchShippingMethods,
  validateCoupon,
  placeOrder,
  fetchAddresses,
  fetchUserPoints,
} from '@/lib/api';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import PaymentResultModal from '@/components/checkout/PaymentResultModal';

interface CustomerInfo {
  fullName: string;
  email: string;
  phone: string;
  address: string;
}

interface CheckoutContextType {
  shippingMethods: ShippingMethod[];
  selectedShippingMethod: ShippingMethod | null;
  setSelectedShippingMethod: (method: ShippingMethod) => void;
  couponCode: string;
  setCouponCode: (code: string) => void;
  couponResult: CouponValidationResult | null;
  handleValidateCoupon: () => Promise<void>;
  handleRemoveCoupon: () => void;
  customerInfo: CustomerInfo;
  setCustomerInfo: React.Dispatch<React.SetStateAction<CustomerInfo>>;
  addresses: Address[];
  selectedAddressId: number | 'new' | null;
  setSelectedAddressId: (id: number | 'new') => void;
  paymentMethod: 'COD' | 'QR_CODE';
  setPaymentMethod: (method: 'COD' | 'QR_CODE') => void;
  notes: string;
  setNotes: (notes: string) => void;
  isAgreed: boolean;
  setIsAgreed: (agreed: boolean) => void;
  isSubmitting: boolean;
  placeOrder: () => Promise<void>;
  pricing: {
    subtotal: number;
    shippingFee: number;
    discount: number;
    pointsDiscount: number;
    total: number;
  };
  isUsingPoints: boolean;
  setIsUsingPoints: (use: boolean) => void;
  pointsToUse: number;
  setPointsToUse: (points: number) => void;
  userPoints: number;
  pointsDiscount: number;
  pointToCurrencyRate: number;
  maxPointsUsagePercentage: number;
  modalState: {
    isOpen: boolean;
    paymentMethod: 'COD' | 'QR_CODE';
    orderCode: string;
    paymentUrl: string | null;
  };
  closeModal: () => void;
}

const CheckoutContext = createContext<CheckoutContextType | undefined>(undefined);

export const CheckoutProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const {
    items,
    totalAmount,
    resetCartState,
    isLoading: isCartLoading,
    error: cartError,
  } = useCart();
  const { user, isLoading: isAuthLoading } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [selectedShippingMethod, setSelectedShippingMethod] =
    useState<ShippingMethod | null>(null);
  const [couponCode, setCouponCodeState] = useState('');
  const [couponResult, setCouponResult] =
    useState<CouponValidationResult | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'QR_CODE'>('COD');
  const [notes, setNotes] = useState('');
  const [isAgreed, setIsAgreed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState<
    number | 'new' | null
  >(null);
  const prevSelectedAddressIdRef = useRef<number | 'new' | null>(null);

  const [isUsingPoints, setIsUsingPoints] = useState(false);
  const [pointsToUse, setPointsToUse] = useState(0);

  const { data: pointsInfo, error: pointsError } = useQuery({
    queryKey: ['user-points'],
    queryFn: fetchUserPoints,
    enabled: !!user,
  });

  useEffect(() => {
    if (pointsError) {
      console.error('Points error:', pointsError);
    }
  }, [pointsError]);

  const userPoints = pointsInfo?.currentPoints ?? 0;
  const pointToCurrencyRate = pointsInfo?.exchangeRate ?? 10;
  const maxPointsUsagePercentage = pointsInfo?.maxUsagePercentage ?? 50;

  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    paymentMethod: 'COD' | 'QR_CODE';
    orderCode: string;
    paymentUrl: string | null;
  }>({
    isOpen: false,
    paymentMethod: 'COD',
    orderCode: '',
    paymentUrl: null,
  });

  const isOrderPlacedRef = useRef(false);

  const closeModal = () => {
    const placedCode = modalState.orderCode;
    setModalState((prev) => ({ ...prev, isOpen: false }));
    if (isOrderPlacedRef.current && placedCode) {
      router.push(`/checkout/success?orderCode=${placedCode}`);
    }
  };

  const prevUserRef = useRef<typeof user>(null);

  useEffect(() => {
    const userJustLoggedIn = prevUserRef.current === null && user !== null;
    prevUserRef.current = user;

    if (userJustLoggedIn) return;
    if (isOrderPlacedRef.current) return;

    if (!isCartLoading && !isAuthLoading && !cartError && items.length === 0) {
      toast.error('Giỏ hàng của bạn đang trống');
      router.push('/products');
    }
  }, [items, isCartLoading, isAuthLoading, cartError, router, user]);

  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: '',
  });

  const EMPTY_ARRAY = React.useMemo(() => [], []);

  const { data: shippingMethodsData } = useQuery({
    queryKey: ['shipping-methods'],
    queryFn: fetchShippingMethods,
  });
  const shippingMethods = shippingMethodsData || EMPTY_ARRAY;

  const { data: addressesData } = useQuery({
    queryKey: ['addresses'],
    queryFn: fetchAddresses,
    enabled: !!user,
  });
  const addresses = addressesData || EMPTY_ARRAY;

  useEffect(() => {
    if (shippingMethods.length > 0 && !selectedShippingMethod) {
      setSelectedShippingMethod(shippingMethods[0]);
    }
  }, [shippingMethods, selectedShippingMethod]);

  useEffect(() => {
    if (!isAuthLoading && user) {
      if (addresses.length > 0) {
        const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];
        setSelectedAddressId(defaultAddr.id);
      } else {
        setSelectedAddressId('new');
      }
    } else if (!isAuthLoading && !user) {
      setSelectedAddressId('new');
    }
  }, [addresses, user, isAuthLoading]);

  useEffect(() => {
    const prevSelected = prevSelectedAddressIdRef.current;
    prevSelectedAddressIdRef.current = selectedAddressId;

    if (selectedAddressId && selectedAddressId !== 'new') {
      const addr = addresses.find((a) => a.id === selectedAddressId);
      if (addr) {
        setCustomerInfo((prev) => {
          const newAddress = `${addr.addressDetail}, ${addr.ward}, ${addr.district}, ${addr.province}`;
          if (
            prev.fullName === addr.fullName &&
            prev.phone === addr.phone &&
            prev.address === newAddress &&
            prev.email === (user?.email || '')
          ) {
            return prev;
          }
          return {
            fullName: addr.fullName,
            email: user?.email || '',
            phone: addr.phone,
            address: newAddress,
          };
        });
      }
    } else if (selectedAddressId === 'new') {
      const switchedFromSaved = prevSelected !== null && prevSelected !== 'new';
      setCustomerInfo((prev) => {
        const nextFullName = prev.fullName || user?.fullName || '';
        const nextEmail = prev.email || user?.email || '';
        const nextPhone = prev.phone || user?.phone || '';
        const nextAddress = switchedFromSaved ? '' : prev.address;
        if (
          prev.fullName === nextFullName &&
          prev.email === nextEmail &&
          prev.phone === nextPhone &&
          prev.address === nextAddress
        ) {
          return prev;
        }
        return {
          fullName: nextFullName,
          email: nextEmail,
          phone: nextPhone,
          address: nextAddress,
        };
      });
    }
  }, [selectedAddressId, addresses, user]);

  // Clear applied coupon if user edits the code or subtotal drops below validity
  const setCouponCode = (code: string) => {
    setCouponCodeState(code);
    if (couponResult && code.trim().toUpperCase() !== couponResult.code.toUpperCase()) {
      setCouponResult(null);
    }
  };

  useEffect(() => {
    if (couponResult?.isValid && couponResult.code) {
      validateCoupon(couponResult.code, totalAmount)
        .then(setCouponResult)
        .catch(() => {
          setCouponResult(null);
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalAmount]);

  const handleValidateCoupon = async () => {
    const trimmed = couponCode.trim();
    if (!trimmed) return;
    try {
      const result = await validateCoupon(trimmed, totalAmount);
      setCouponResult(result);
      toast.success('Áp dụng mã giảm giá thành công!');
    } catch (err: unknown) {
      setCouponResult(null);
      toast.error(err instanceof Error ? err.message : 'Mã giảm giá không hợp lệ');
    }
  };

  const handleRemoveCoupon = () => {
    setCouponCodeState('');
    setCouponResult(null);
  };

  const subtotal = Number(totalAmount) || 0;
  const shippingFee = Number(selectedShippingMethod?.price || 0);
  const discount = Math.min(Number(couponResult?.discountAmount || 0), subtotal);
  const prePointsTotal = Math.max(0, subtotal + shippingFee - discount);
  const maxAllowedPointsDiscount =
    prePointsTotal * (maxPointsUsagePercentage / 100);
  const maxAllowedPoints = Math.min(
    userPoints,
    Math.floor(maxAllowedPointsDiscount / Math.max(1, pointToCurrencyRate)),
  );

  // Clamp pointsToUse whenever order total/shipping/coupon changes
  useEffect(() => {
    if (pointsToUse > maxAllowedPoints) {
      setPointsToUse(maxAllowedPoints);
    }
  }, [maxAllowedPoints, pointsToUse]);

  const effectivePointsToUse = isUsingPoints
    ? Math.min(pointsToUse, maxAllowedPoints)
    : 0;
  const pointsDiscount = effectivePointsToUse * pointToCurrencyRate;

  const pricing = {
    subtotal,
    shippingFee,
    discount,
    pointsDiscount,
    total: Math.max(0, prePointsTotal - pointsDiscount),
  };

  const handlePlaceOrder = async () => {
    if (!isAgreed) {
      toast.error('Vui lòng đồng ý với điều khoản sử dụng');
      return;
    }

    if (!selectedShippingMethod) {
      toast.error('Vui lòng chọn phương thức vận chuyển');
      return;
    }

    if (
      !customerInfo.fullName ||
      !customerInfo.email ||
      !customerInfo.phone ||
      !customerInfo.address
    ) {
      toast.error('Vui lòng nhập đầy đủ thông tin giao hàng');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: CreateOrderPayload = {
        customerInfo,
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        shippingMethodId: selectedShippingMethod.id,
        couponCode: couponResult?.isValid ? couponResult.code : undefined,
        paymentMethod,
        notes,
        usePoints: isUsingPoints && effectivePointsToUse > 0,
        pointsToUse:
          isUsingPoints && effectivePointsToUse > 0
            ? effectivePointsToUse
            : undefined,
      };

      const response = await placeOrder(payload);
      toast.success('Đặt hàng thành công!');

      isOrderPlacedRef.current = true;
      resetCartState();
      if (user) {
        queryClient.invalidateQueries({ queryKey: ['user-points'] });
      }

      setModalState({
        isOpen: true,
        paymentMethod,
        orderCode: response.orderCode,
        paymentUrl: response.paymentUrl,
      });
    } catch (err: unknown) {
      toast.error(
        err instanceof Error
          ? err.message
          : 'Đặt hàng thất bại. Vui lòng thử lại.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <CheckoutContext.Provider
      value={{
        shippingMethods,
        selectedShippingMethod,
        setSelectedShippingMethod,
        couponCode,
        setCouponCode,
        couponResult,
        handleValidateCoupon,
        handleRemoveCoupon,
        customerInfo,
        setCustomerInfo,
        addresses,
        selectedAddressId,
        setSelectedAddressId,
        paymentMethod,
        setPaymentMethod,
        notes,
        setNotes,
        isAgreed,
        setIsAgreed,
        isSubmitting,
        placeOrder: handlePlaceOrder,
        pricing,
        isUsingPoints,
        setIsUsingPoints,
        pointsToUse,
        setPointsToUse,
        userPoints,
        pointsDiscount,
        pointToCurrencyRate,
        maxPointsUsagePercentage,
        modalState,
        closeModal,
      }}
    >
      {children}
      <PaymentResultModal
        isOpen={modalState.isOpen}
        paymentMethod={modalState.paymentMethod}
        orderCode={modalState.orderCode}
        paymentUrl={modalState.paymentUrl}
        onClose={closeModal}
      />
    </CheckoutContext.Provider>
  );
};

export const useCheckout = () => {
  const context = useContext(CheckoutContext);
  if (context === undefined) {
    throw new Error('useCheckout must be used within a CheckoutProvider');
  }
  return context;
};
