"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

import { useCart } from './CartProvider';
import { useAuth } from './AuthProvider';
import { ShippingMethod, CouponValidationResult, CreateOrderPayload, Address } from '@/lib/types';
import { fetchShippingMethods, validateCoupon, placeOrder, fetchAddresses, fetchUserPoints } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import PaymentResultModal from '@/components/checkout/PaymentResultModal';


interface CheckoutContextType {
  shippingMethods: ShippingMethod[];
  selectedShippingMethod: ShippingMethod | null;
  setSelectedShippingMethod: (method: ShippingMethod) => void;
  couponCode: string;
  setCouponCode: (code: string) => void;
  couponResult: CouponValidationResult | null;
  handleValidateCoupon: () => Promise<void>;
  customerInfo: {
    fullName: string;
    email: string;
    phone: string;
    address: string;
  };
  setCustomerInfo: (info: any) => void;
  addresses: any[];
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
  // Payment result modal
  modalState: {
    isOpen: boolean;
    paymentMethod: 'COD' | 'QR_CODE';
    orderCode: string;
    paymentUrl: string | null;
  };
  closeModal: () => void;
}

const CheckoutContext = createContext<CheckoutContextType | undefined>(undefined);

export const CheckoutProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { items, totalAmount, clearCart, isLoading: isCartLoading, error: cartError } = useCart();
  const { user, isLoading: isAuthLoading } = useAuth();
  const router = useRouter();

  const [selectedShippingMethod, setSelectedShippingMethod] = useState<ShippingMethod | null>(null);
  const [couponCode, setCouponCode] = useState('');
  const [couponResult, setCouponResult] = useState<CouponValidationResult | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'QR_CODE'>('COD');
  const [notes, setNotes] = useState('');
  const [isAgreed, setIsAgreed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState<number | 'new' | null>(null);
  
  // Points states
  const [isUsingPoints, setIsUsingPoints] = useState(false);
  const [pointsToUse, setPointsToUse] = useState(0);

  const { data: pointsInfo, isLoading: isPointsLoading, error: pointsError } = useQuery({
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

  const closeModal = () => setModalState(prev => ({ ...prev, isOpen: false }));

  // Track previous user to detect login transition
  const prevUserRef = useRef<typeof user>(null);
  // Suppress redirect after successful order (cart will be cleared)
  const isOrderPlacedRef = useRef(false);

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


  const [customerInfo, setCustomerInfo] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: '',
  });

  const EMPTY_ARRAY = React.useMemo(() => [], []);

  // Fetch Shipping Methods
  const { data: shippingMethodsData } = useQuery({
    queryKey: ['shipping-methods'],
    queryFn: fetchShippingMethods,
  });
  const shippingMethods = shippingMethodsData || EMPTY_ARRAY;

  // Fetch Saved Addresses
  const { data: addressesData } = useQuery({
    queryKey: ['addresses'],
    queryFn: fetchAddresses,
    enabled: !!user,
  });
  const addresses = addressesData || EMPTY_ARRAY;

  // Set default shipping method once loaded
  useEffect(() => {
    if (shippingMethods.length > 0 && !selectedShippingMethod) {
      setSelectedShippingMethod(shippingMethods[0]);
    }
  }, [shippingMethods, selectedShippingMethod]);

  // Set default address or select 'new'
  useEffect(() => {
    if (!isAuthLoading && user) {
      if (addresses.length > 0) {
        const defaultAddr = addresses.find(a => a.isDefault) || addresses[0];
        setSelectedAddressId(defaultAddr.id);
      } else {
        setSelectedAddressId('new');
      }
    } else if (!isAuthLoading && !user) {
      setSelectedAddressId('new');
    }
  }, [addresses, user, isAuthLoading]);

  // Sync customerInfo when selectedAddressId changes
  useEffect(() => {
    if (selectedAddressId && selectedAddressId !== 'new') {
      const addr = addresses.find(a => a.id === selectedAddressId);
      if (addr) {
        setCustomerInfo(prev => {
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
       setCustomerInfo(prev => {
         if (prev.address === '' && 
             prev.fullName === (user?.fullName || prev.fullName) &&
             prev.email === (user?.email || prev.email) &&
             prev.phone === (user?.phone || prev.phone)
         ) {
           return prev;
         }
         return {
           ...prev,
           fullName: user?.fullName || prev.fullName,
           email: user?.email || prev.email,
           phone: user?.phone || prev.phone,
           address: '',
         };
       });
    }
  }, [selectedAddressId, addresses, user]);

  const handleValidateCoupon = async () => {
    if (!couponCode) return;
    try {
      const result = await validateCoupon(couponCode, totalAmount);
      setCouponResult(result);
      toast.success('Áp dụng mã giảm giá thành công!');
    } catch (error: any) {
      setCouponResult(null);
      toast.error(error.message || 'Mã giảm giá không hợp lệ');
    }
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

    if (!customerInfo.fullName || !customerInfo.email || !customerInfo.phone || !customerInfo.address) {
      toast.error('Vui lòng nhập đầy đủ thông tin giao hàng');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: CreateOrderPayload = {
        customerInfo,
        items: items.map(item => ({ productId: item.productId, quantity: item.quantity })),
        shippingMethodId: selectedShippingMethod.id,
        couponCode: couponResult?.isValid ? couponCode : undefined,
        paymentMethod,
        notes,
        usePoints: isUsingPoints,
        pointsToUse: isUsingPoints ? pointsToUse : undefined,
      };

      const response = await placeOrder(payload);
      toast.success('Đặt hàng thành công!');

      // Mark order as placed to suppress empty-cart redirect
      isOrderPlacedRef.current = true;

      // Clear cart
      await clearCart();

      // Show payment result modal instead of immediate redirect
      setModalState({
        isOpen: true,
        paymentMethod,
        orderCode: response.orderCode,
        paymentUrl: response.paymentUrl,
      });

    } catch (error: any) {
      toast.error(error.message || 'Đặt hàng thất bại. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const pointsDiscount = isUsingPoints ? Math.min(pointsToUse * pointToCurrencyRate, Number(totalAmount) + Number(selectedShippingMethod?.price || 0) - Number(couponResult?.discountAmount || 0)) : 0;

  const pricing = {
    subtotal: Number(totalAmount),
    shippingFee: Number(selectedShippingMethod?.price || 0),
    discount: Number(couponResult?.discountAmount || 0),
    pointsDiscount: pointsDiscount,
    total: Math.max(0, Number(totalAmount) + Number(selectedShippingMethod?.price || 0) - Number(couponResult?.discountAmount || 0) - pointsDiscount),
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
