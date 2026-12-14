"use client";

import { useEffect } from 'react';
import { useAuthStore } from '../store/use-auth-store';
import { useCartStore } from '../store/use-cart-store';
import { getMeApi } from '../lib/auth';

let inFlightAuthInit: Promise<void> | null = null;

/**
 * Custom hook tự động kiểm tra phiên đăng nhập & giỏ hàng duy nhất 1 lần cho mỗi phiên trình duyệt,
 * tránh gọi lại /auth/me và /cart khi người dùng chuyển giữa các trang.
 */
export function useAuthInit() {
  const isInitialized = useAuthStore((state) => state.isInitialized);

  useEffect(() => {
    if (useAuthStore.getState().isInitialized) {
      return;
    }

    if (!inFlightAuthInit) {
      inFlightAuthInit = (async () => {
        const { setUser, logout, setInitialized } = useAuthStore.getState();
        const { mergeGuestCart, fetchCart } = useCartStore.getState();
        try {
          const user = await getMeApi();
          setUser(user);
          await mergeGuestCart();
        } catch {
          logout();
          await fetchCart();
        } finally {
          setInitialized(true);
          inFlightAuthInit = null;
        }
      })();
    }
  }, []);

  return { isLoading: !isInitialized };
}
