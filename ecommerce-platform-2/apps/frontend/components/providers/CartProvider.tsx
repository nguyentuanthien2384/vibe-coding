"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';

import { useAuth } from './AuthProvider';
import { Cart, CartItem, Product } from '@/lib/types';
import { fetchCart, addToCartAPI, updateCartItemAPI, removeCartItemAPI, clearCartAPI } from '@/lib/cart-api';
import { fetchProductDetail } from '@/lib/api';

interface CartContextType {
  items: CartItem[];
  totalItems: number;
  totalAmount: number;
  isLoading: boolean;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (productId: number, quantity: number) => Promise<void>;
  updateQuantity: (itemId: number | string, quantity: number) => Promise<void>;
  removeItem: (itemId: number | string) => Promise<void>;
  clearCart: () => Promise<void>;
  error: string | null;
}


const CartContext = createContext<CartContextType | undefined>(undefined);

const GUEST_CART_KEY = 'techbite_guest_cart';

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const prevUserRef = useRef(user);

  // Lưu giỏ hàng xuống LocalStorage khi đăng xuất để người dùng không bị mất sản phẩm
  useEffect(() => {
    if (prevUserRef.current && !user) {
      if (items.length > 0) {
        localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
      }
    }
    prevUserRef.current = user;
  }, [user, items]);

  // Tính toán tổng cộng
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);

  const openCart = () => setIsOpen(true);
  const closeCart = () => setIsOpen(false);

  // Tải giỏ hàng
  const loadCart = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      if (user) {
        const cart = await fetchCart();
        setItems(cart.items);
      } else {
        const localCart = localStorage.getItem(GUEST_CART_KEY);
        if (localCart) {
          setItems(JSON.parse(localCart));
        } else {
          setItems([]);
        }
      }
    } catch (error: any) {
      console.error('Failed to load cart:', error);
      setError(error.message || 'Không thể tải giỏ hàng');
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  // Đồng bộ giỏ hàng khách khi đăng nhập
  useEffect(() => {
    const syncGuestCart = async () => {
      if (user) {
        const localCart = localStorage.getItem(GUEST_CART_KEY);
        if (localCart) {
          const guestItems: CartItem[] = JSON.parse(localCart);
          if (guestItems.length > 0) {
            console.log('Syncing guest cart to account...');
            for (const item of guestItems) {
              await addToCartAPI(item.productId, item.quantity);
            }
            localStorage.removeItem(GUEST_CART_KEY);
            await loadCart();
          }
        }
      }
    };
    syncGuestCart();
  }, [user, loadCart]);

  const saveLocalCart = (newItems: CartItem[]) => {
    setItems(newItems);
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(newItems));
  };

  const addItem = async (productId: number, quantity: number) => {
    try {
      if (user) {
        const cart = await addToCartAPI(productId, quantity);
        setItems(cart.items);
      } else {
        // Xử lý giỏ hàng khách
        const existingItemIndex = items.findIndex(item => item.productId === productId);
        let newItems = [...items];

        if (existingItemIndex > -1) {
          const item = newItems[existingItemIndex];
          const updatedQuantity = item.quantity + quantity;
          if (updatedQuantity > item.stock) {
            alert(`Chỉ còn ${item.stock} sản phẩm trong kho`);
            return;
          }
          newItems[existingItemIndex] = {
            ...item,
            quantity: updatedQuantity,
            subtotal: updatedQuantity * (item.salePrice || item.price),
          };
        } else {
          // Lấy thông tin sản phẩm để lưu vào LocalStorage
          const product = await fetchProductDetail(productId.toString());
          if (product.stock < quantity) {
            alert(`Chỉ còn ${product.stock} sản phẩm trong kho`);
            return;
          }
          const newItem: CartItem = {
            id: Math.random(), // ID tạm cho guest item
            productId: product.id,
            name: product.name,
            imageUrl: product.imageUrl,
            price: product.price,
            salePrice: product.salePrice,
            quantity: quantity,
            subtotal: quantity * (product.salePrice || product.price),
            stock: product.stock,
          };
          newItems.push(newItem);
        }
        saveLocalCart(newItems);
      }
      setIsOpen(true); // Tự động mở giỏ hàng khi thêm sản phẩm
    } catch (error: any) {
      alert(error.message || 'Không thể thêm vào giỏ hàng');
    }
  };

  const updateQuantity = async (itemId: number | string, quantity: number) => {
    try {
      if (user) {
        const cart = await updateCartItemAPI(Number(itemId), quantity);
        setItems(cart.items);
      } else {
        const newItems = items.map(item => {
          if (item.id.toString() === itemId.toString()) {
            if (quantity > item.stock) {
              alert(`Chỉ còn ${item.stock} sản phẩm trong kho`);
              return item;
            }
            return {
              ...item,
              quantity,
              subtotal: quantity * (item.salePrice || item.price),
            };
          }
          return item;
        });
        saveLocalCart(newItems);
      }
    } catch (error: any) {
      alert(error.message || 'Không thể cập nhật số lượng');
    }
  };

  const removeItem = async (itemId: number | string) => {
    try {
      if (user) {
        const cart = await removeCartItemAPI(Number(itemId));
        setItems(cart.items);
      } else {
        const newItems = items.filter(item => item.id.toString() !== itemId.toString());
        saveLocalCart(newItems);
      }
    } catch (error: any) {
      alert(error.message || 'Không thể xóa sản phẩm');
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
    } catch (error: any) {
      alert(error.message || 'Không thể làm trống giỏ hàng');
    }
  };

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
