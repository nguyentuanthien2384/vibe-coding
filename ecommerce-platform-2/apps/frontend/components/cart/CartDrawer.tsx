"use client";

import React from "react";
import Image from "next/image";

export interface ProductThumbnail {
  url: string;
  altText: string;
}

export interface CartItemModel {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  maxStock?: number;
  thumbnail: ProductThumbnail;
}

export interface CartItemProps {
  item: CartItemModel;
  isUpdating?: boolean;
  onUpdateQuantity: (id: string, newQuantity: number) => void;
  onRemove: (id: string) => void;
}

export interface QuantitySelectorProps {
  value: number;
  min?: number;
  max?: number;
  disabled?: boolean;
  onIncrease: () => void;
  onDecrease: () => void;
}

export interface CartSummaryFooterProps {
  subtotal: number;
  shippingFee: number;
  total: number;
  onCheckout: () => void;
  isCheckingOut?: boolean;
}

export interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItemModel[];
  onUpdateQuantity: (id: string, newQuantity: number) => void;
  onRemove: (id: string) => void;
  onCheckout: () => void;
}

const QuantitySelector: React.FC<QuantitySelectorProps> = ({
  value,
  min = 1,
  max = 99,
  disabled = false,
  onIncrease,
  onDecrease,
}) => {
  return (
    <div className="flex items-center bg-surface-container-high rounded-full px-2 py-1">
      <button
        onClick={onDecrease}
        disabled={disabled || value <= min}
        className="w-6 h-6 flex items-center justify-center text-on-surface hover:bg-surface-container-lowest rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span className="material-symbols-outlined text-sm">remove</span>
      </button>
      <span className="mx-3 text-sm font-bold w-4 text-center">{value}</span>
      <button
        onClick={onIncrease}
        disabled={disabled || value >= max}
        className="w-6 h-6 flex items-center justify-center text-on-surface hover:bg-surface-container-lowest rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span className="material-symbols-outlined text-sm">add</span>
      </button>
    </div>
  );
};

const CartItem: React.FC<CartItemProps> = ({
  item,
  isUpdating = false,
  onUpdateQuantity,
  onRemove,
}) => {
  return (
    <div className={`flex items-start gap-3 ${isUpdating ? "opacity-50" : ""}`}>
      <div className="w-16 h-16 bg-surface-container-low rounded-xl overflow-hidden flex-shrink-0 relative">
        <Image
          src={item.thumbnail.url}
          alt={item.thumbnail.altText}
          fill
          className="object-cover"
        />
      </div>
      <div className="flex-1 flex flex-col justify-between h-16">
        <div>
          <h3 className="text-sm font-bold text-on-surface line-clamp-1">
            {item.name}
          </h3>
          <p className="text-tertiary text-sm font-bold mt-0.5">
            {new Intl.NumberFormat("vi-VN", {
              style: "currency",
              currency: "VND",
            }).format(item.price)}
          </p>
        </div>
        <div className="flex items-center justify-between mt-1">
          <QuantitySelector
            value={item.quantity}
            max={item.maxStock ?? 99}
            onIncrease={() => onUpdateQuantity(item.id, item.quantity + 1)}
            onDecrease={() => onUpdateQuantity(item.id, item.quantity - 1)}
            disabled={isUpdating}
          />
          <button
            onClick={() => onRemove(item.id)}
            disabled={isUpdating}
            className="flex items-center gap-1 text-outline hover:text-error transition-colors text-xs font-medium uppercase tracking-wider disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-sm">delete</span>
            Xóa
          </button>
        </div>
      </div>
    </div>
  );
};

const CartSummaryFooter: React.FC<CartSummaryFooterProps> = ({
  subtotal,
  shippingFee,
  total,
  onCheckout,
  isCheckingOut = false,
}) => {
  return (
    <footer className="p-4 border-t border-surface-variant bg-white/90 backdrop-blur-md space-y-3 shadow-[0_-4px_12px_rgba(0,0,0,0.04)]">
      <div className="space-y-1.5">
        <div className="flex justify-between items-center text-xs sm:text-sm">
          <span className="text-outline">Tạm tính</span>
          <span className="font-medium text-on-surface">
            {new Intl.NumberFormat("vi-VN", {
              style: "currency",
              currency: "VND",
            }).format(subtotal)}
          </span>
        </div>
        <div className="flex justify-between items-center text-xs sm:text-sm">
          <span className="text-outline">Phí giao hàng</span>
          {shippingFee === 0 ? (
            <span className="font-medium text-on-surface-variant">Tính khi thanh toán</span>
          ) : (
            <span className="font-medium text-on-surface">
              {new Intl.NumberFormat("vi-VN", {
                style: "currency",
                currency: "VND",
              }).format(shippingFee)}
            </span>
          )}
        </div>
      </div>
      <div className="pt-1 flex justify-between items-center">
        <span className="text-sm sm:text-base font-medium text-on-surface">Tổng cộng</span>
        <span className="text-lg font-extrabold text-primary tracking-tight">
          {new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND",
          }).format(total)}
        </span>
      </div>
      <button
        onClick={onCheckout}
        disabled={isCheckingOut}
        className="w-full bg-primary hover:bg-primary-container text-white py-3 rounded-full font-bold uppercase tracking-widest text-xs transition-all active:scale-[0.98] shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isCheckingOut ? "Đang xử lý..." : "Thanh Toán"}
      </button>
      <p className="text-center text-[10px] text-outline-variant uppercase font-bold tracking-tighter">
        Giao hàng nhanh từ 2-4 ngày làm việc
      </p>
    </footer>
  );
};

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemove,
  onCheckout,
}) => {
  // Tính toán tổng tiền
  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
  const shippingFee = 0; // Giả sử giao hàng miễn phí
  const total = subtotal + shippingFee;

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />
      <aside
        className={`fixed right-0 top-0 bottom-0 z-50 w-full max-w-sm h-screen bg-white shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <header className="px-5 py-4 border-b border-surface-variant flex items-center justify-between">
          <h2 className="text-lg font-bold text-on-surface tracking-tight">
            Giỏ hàng của bạn
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 text-outline hover:text-on-surface hover:bg-surface-container-low rounded-full transition-colors group"
          >
            <span className="material-symbols-outlined block group-active:scale-90 duration-200">
              close
            </span>
          </button>
        </header>

        <div className="flex-1 p-5 overflow-y-auto space-y-4 flex flex-col">
          {items.length > 0 ? (
            items.map((item) => (
              <CartItem
                key={item.id}
                item={item}
                onUpdateQuantity={onUpdateQuantity}
                onRemove={onRemove}
              />
            ))
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-outline">
              <span className="material-symbols-outlined text-4xl mb-4">
                production_quantity_limits
              </span>
              <p>Giỏ hàng của bạn đang trống</p>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <CartSummaryFooter
            subtotal={subtotal}
            shippingFee={shippingFee}
            total={total}
            onCheckout={onCheckout}
          />
        )}
      </aside>
    </>
  );
};

export default CartDrawer;
