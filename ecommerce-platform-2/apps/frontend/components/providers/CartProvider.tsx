"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import toast from 'react-hot-toast';
import { useAuth } from './AuthProvider';
import { CartItem } from '@/lib/types';
import {
  fetchCart,
  addToCartAPI,
  updateCartItemAPI,
  removeCartItemAPI,
  clearCartAPI,
} from '@/lib/cart-api';
import { fetchProductDetail } from '@/lib/api';

interface CartContextType {
  items: CartItem[];
  totalItems: number;
  totalAmount: number;
  isLoading: boolean;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (
    productId: number,
    quantity: number,
    options?: { openDrawer?: boolean; silent?: boolean },
  ) => Promise<boolean>;
  updateQuantity: (itemId: number | string, quantity: number) => Promise<void>;
  removeItem: (itemId: number | string) => Promise<void>;
  clearCart: () => Promise<void>;
  resetCartState: () => void;
  error: string | null;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const GUEST_CART_KEY = 'techbite_guest_cart';

function getEffectiveItemPrice(
  price: number | string,
  salePrice: number | string | null | undefined,
): number {
  const base = Number(price) || 0;
  const sale = salePrice != null ? Number(salePrice) : null;
  if (sale !== null && sale > 0 && sale < base) return sale;
  return base;
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const itemsRef = useRef<CartItem[]>(items);
  itemsRef.current = items;

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);

  const openCart = () => setIsOpen(true);
  const closeCart = () => setIsOpen(false);

  const saveLocalCart = useCallback((newItems: CartItem[]) => {
    setItems(newItems);
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(newItems));
  }, []);

  // Sequential guest-cart merge + load on auth state change
  useEffect(() => {
    if (isAuthLoading) return;

    let cancelled = false;

    const initializeCart = async () => {
      setIsLoading(true);
      setError(null);

      try {
        if (user) {
          const localRaw = localStorage.getItem(GUEST_CART_KEY);
          if (localRaw) {
            try {
              const guestItems: CartItem[] = JSON.parse(localRaw);
              if (Array.isArray(guestItems) && guestItems.length > 0) {
                for (const item of guestItems) {
                  try {
                    await addToCartAPI(item.productId, item.quantity);
                  } catch {
                    // Continue merging remaining items even if one is out-of-stock/inactive
                  }
                }
              }
            } finally {
              localStorage.removeItem(GUEST_CART_KEY);
            }
          }

          const cart = await fetchCart();
          if (!cancelled) {
            setItems(cart.items);
          }
        } else {
          const localRaw = localStorage.getItem(GUEST_CART_KEY);
          if (!cancelled) {
            if (localRaw) {
              try {
                const parsed = JSON.parse(localRaw) as CartItem[];
                setItems(
                  Array.isArray(parsed)
                    ? parsed.map((i) => ({
                        ...i,
                        price: Number(i.price),
                        salePrice: i.salePrice != null ? Number(i.salePrice) : null,
                        subtotal:
                          i.quantity * getEffectiveItemPrice(i.price, i.salePrice),
                      }))
                    : [],
                );
              } catch {
                setItems([]);
              }
            } else {
              setItems([]);
            }
          }
        }
      } catch (err: unknown) {
        if (!cancelled) {
          const msg =
            err instanceof Error ? err.message : 'Không thể tải giỏ hàng';
          setError(msg);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    initializeCart();
    return () => {
      cancelled = true;
    };
  }, [user, isAuthLoading]);

  const addItem = async (
    productId: number,
    quantity: number,
    options?: { openDrawer?: boolean; silent?: boolean },
  ): Promise<boolean> => {
    const shouldOpen = options?.openDrawer ?? true;
    const silent = options?.silent ?? false;

    try {
      if (user) {
        const cart = await addToCartAPI(productId, quantity);
        setItems(cart.items);
      } else {
        const currentItems = [...itemsRef.current];
        const existingItemIndex = currentItems.findIndex(
          (item) => item.productId === productId,
        );

        if (existingItemIndex > -1) {
          const existing = currentItems[existingItemIndex];
          const updatedQuantity = existing.quantity + quantity;
          if (updatedQuantity > existing.stock) {
            if (!silent) {
              toast.error(`Chỉ còn ${existing.stock} sản phẩm trong kho`);
            }
            return false;
          }
          const unitPrice = getEffectiveItemPrice(
            existing.price,
            existing.salePrice,
          );
          currentItems[existingItemIndex] = {
            ...existing,
            quantity: updatedQuantity,
            subtotal: updatedQuantity * unitPrice,
          };
        } else {
          const product = await fetchProductDetail(productId.toString());
          if (Number(product.stock) <= 0) {
            if (!silent) toast.error('Sản phẩm đã hết hàng');
            return false;
          }
          if (Number(product.stock) < quantity) {
            if (!silent) {
              toast.error(`Chỉ còn ${product.stock} sản phẩm trong kho`);
            }
            return false;
          }
          const basePrice = Number(product.price);
          const salePrice =
            product.salePrice != null ? Number(product.salePrice) : null;
          const unitPrice = getEffectiveItemPrice(basePrice, salePrice);
          const newItem: CartItem = {
            id: Date.now() + Math.floor(Math.random() * 1000),
            productId: product.id,
            name: product.name,
            imageUrl: product.imageUrl,
            price: basePrice,
            salePrice,
            quantity,
            subtotal: quantity * unitPrice,
            stock: Number(product.stock),
          };
          currentItems.push(newItem);
        }
        itemsRef.current = currentItems;
        saveLocalCart(currentItems);
      }

      if (shouldOpen) {
        setIsOpen(true);
      }
      if (!silent) {
        toast.success('Đã thêm sản phẩm vào giỏ hàng');
      }
      return true;
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Không thể thêm vào giỏ hàng';
      if (!silent) {
        toast.error(msg);
      }
      return false;
    }
  };

  const updateQuantity = async (
    itemId: number | string,
    quantity: number,
  ) => {
    try {
      if (user) {
        const cart = await updateCartItemAPI(Number(itemId), quantity);
        setItems(cart.items);
      } else {
        const newItems = itemsRef.current.map((item) => {
          if (item.id.toString() === itemId.toString()) {
            if (quantity > item.stock) {
              toast.error(`Chỉ còn ${item.stock} sản phẩm trong kho`);
              return item;
            }
            const unitPrice = getEffectiveItemPrice(item.price, item.salePrice);
            return {
              ...item,
              quantity,
              subtotal: quantity * unitPrice,
            };
          }
          return item;
        });
        saveLocalCart(newItems);
      }
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : 'Không thể cập nhật số lượng',
      );
    }
  };

  const removeItem = async (itemId: number | string) => {
    try {
      if (user) {
        const cart = await removeCartItemAPI(Number(itemId));
        setItems(cart.items);
      } else {
        const newItems = itemsRef.current.filter(
          (item) => item.id.toString() !== itemId.toString(),
        );
        saveLocalCart(newItems);
      }
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : 'Không thể xóa sản phẩm',
      );
    }
  };

  const clearCart = async () => {
    try {
      if (user) {
        const cart = await clearCartAPI();
        setItems(cart.items);
      } else {
        saveLocalCart([]);
      }
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : 'Không thể làm trống giỏ hàng',
      );
    }
  };

  const resetCartState = useCallback(() => {
    setItems([]);
    itemsRef.current = [];
    if (!user) {
      localStorage.removeItem(GUEST_CART_KEY);
    }
  }, [user]);

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        totalAmount,
        isLoading,
        isOpen,
        openCart,
        closeCart,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        resetCartState,
        error,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
