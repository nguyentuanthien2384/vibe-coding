"use client";

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { usePathname, useSearchParams, useRouter } from 'next/navigation';

import { CartDrawer, CartItemModel } from '@/components/cart/CartDrawer';
import { SearchSuggest } from '@/components/search/SearchSuggest';
import { useAuth } from '../providers/AuthProvider';
import { useCart } from '../providers/CartProvider';
import { getImageUrl } from '@/lib/utils';
import { NotificationCenter } from './NotificationCenter';
import { Suspense } from 'react';

interface HeaderProps {
  siteName?: string;
  logo?: string;
  menu?: Array<{ label: string; url: string }>;
}

const DEFAULT_MENU: Array<{ label: string; url: string }> = [
  { label: 'Trang chủ', url: '/' },
  { label: 'Sản phẩm', url: '/products' },
  { label: 'Bài viết', url: '/blog' },
];

export const Header = ({ siteName, logo, menu = [] }: HeaderProps) => {
  const displaySiteName = siteName || "TechBite";
  const displayMenu = menu.length > 0 ? menu : DEFAULT_MENU;
  const dashUrl = process.env.NEXT_PUBLIC_DASH_URL || 'http://localhost:3002';
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const router = useRouter();
  const { user, logout, isLoading: isAuthLoading } = useAuth();
  const { 
    items: cartItems, 
    totalItems, 
    isOpen: isCartOpen, 
    openCart, 
    closeCart,
    updateQuantity,
    removeItem
  } = useCart();

  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Đóng mobile menu khi chuyển trang hoặc thay đổi query search
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname, searchParams]);

  return (
    <>
      <nav className="sticky top-0 w-full z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl shadow-sm dark:shadow-none">
        <div className="flex justify-between items-center px-4 lg:px-6 py-2.5 max-w-7xl mx-auto gap-3">
          {/* Brand Logo & Mobile Toggle */}
          <div className="flex items-center gap-2">
            <button
              className="md:hidden p-1.5 -ml-1.5 text-on-surface-variant hover:bg-surface-container-high rounded-full transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <span className="material-symbols-outlined">{isMobileMenuOpen ? 'close' : 'menu'}</span>
            </button>
            <Link href="/" className="flex items-center gap-2">
              {logo ? (
                <img src={getImageUrl(logo)} alt={displaySiteName} className="h-8 w-auto object-contain" />
              ) : (
                <span className="text-xl font-black tracking-tight text-blue-600 dark:text-blue-400">
                  {displaySiteName}
                </span>
              )}
            </Link>
          </div>

          {/* Search Bar (Desktop) */}
          <div className="flex-1 max-w-md lg:max-w-lg hidden md:flex">
            <SearchSuggest />
          </div>

          {/* Trailing Actions */}
          <div className="flex items-center gap-2 md:gap-3">
            {/* Desktop Menu */}
            <div className="hidden lg:flex items-center gap-5 mr-2">
              {displayMenu.map((item, index) => (
                <Link 
                  key={index}
                  className="text-sm text-slate-600 dark:text-slate-400 font-medium hover:text-blue-600 dark:hover:text-blue-400 transition-all whitespace-nowrap" 
                  href={item.url}
                >
                  {item.label}
                </Link>
              ))}
            </div>

            {isAuthLoading ? (
              <div className="w-20 h-8 bg-surface-container-high animate-pulse rounded-full"></div>
            ) : user ? (
              <div className="flex items-center gap-2">
                {(user.role === 'ADMIN' || user.role === 'STAFF') && (
                  <a
                    href={dashUrl}
                    className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary/10 text-secondary font-bold text-xs hover:bg-secondary hover:text-white transition-all whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-sm">admin_panel_settings</span>
                    Quản trị
                  </a>
                )}
                <Link 
                  href="/profile" 
                  className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 hover:bg-surface-container-low rounded-full transition-all group"
                >
                  <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary transition-all">
                    <span className="material-symbols-outlined text-primary text-base group-hover:text-white transition-all">person</span>
                  </div>
                  <span className="text-xs font-bold text-on-surface">
                    {user.fullName}
                  </span>
                </Link>
                <button
                  onClick={logout}
                  className="px-4 py-1.5 bg-outline-variant text-on-surface rounded-full font-bold text-xs hover:bg-surface-container-high transition-all active:scale-95 duration-200"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link href="/login" className="px-4 py-1.5 bg-secondary text-on-secondary rounded-full font-bold text-xs hover:bg-secondary-container transition-all active:scale-95 duration-200 text-center">
                Login
              </Link>
            )}

            {user && (
              <Suspense fallback={<div className="w-9 h-9 bg-surface-container-low rounded-full animate-pulse" />}>
                <NotificationCenter />
              </Suspense>
            )}

            <div className="relative group">
              <button
                onClick={openCart}
                className="w-9 h-9 flex items-center justify-center bg-surface-container-low rounded-full hover:bg-surface-container-high transition-all active:scale-90 duration-200"
              >
                <span className="material-symbols-outlined text-[20px] text-on-surface-variant">shopping_cart</span>
              </button>
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-tertiary text-on-tertiary rounded-full text-[10px] font-bold flex items-center justify-center animate-in zoom-in duration-300">
                  {totalItems}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {isMobileMenuOpen && (
          <div className="absolute top-full left-0 w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-b border-surface-variant/20 shadow-lg md:hidden flex flex-col p-4 gap-4">
            <div className="w-full">
              <SearchSuggest />
            </div>
            <div className="flex flex-col gap-2 mt-2">
              {displayMenu.map((item, index) => (
                <Link 
                  key={index}
                  className="px-4 py-3 font-medium hover:bg-surface-container-low rounded-lg transition-colors border-b border-surface-variant/10" 
                  href={item.url}
                >
                  {item.label}
                </Link>
              ))}
              
              {user ? (
                <div className="flex flex-col gap-2">
                  {(user.role === 'ADMIN' || user.role === 'STAFF') && (
                    <a
                      href={dashUrl}
                      className="px-4 py-3 font-bold text-secondary hover:bg-secondary/5 rounded-lg transition-colors border-b border-surface-variant/10 flex items-center gap-3"
                    >
                      <span className="material-symbols-outlined">admin_panel_settings</span>
                      Trang quản trị (Dashboard)
                    </a>
                  )}
                  <Link 
                    href="/profile" 
                    className="px-4 py-3 font-bold text-primary hover:bg-primary/5 rounded-lg transition-colors border-b border-surface-variant/10 flex items-center gap-3"
                  >
                    <span className="material-symbols-outlined">account_circle</span>
                    Hồ sơ của tôi ({user.fullName})
                  </Link>
                  <button
                    onClick={logout}
                    className="mt-4 w-full py-3 bg-outline-variant text-on-surface rounded-xl font-bold text-sm hover:bg-surface-container-high transition-all active:scale-95 duration-200"
                  >
                    Đăng xuất
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="mt-4 w-full py-3 bg-secondary text-on-secondary rounded-xl font-bold text-sm hover:bg-secondary-container transition-all active:scale-95 duration-200 text-center"
                >
                  Login
                </Link>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Tích hợp Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={closeCart}
        items={cartItems.map(item => {
          const base = Number(item.price) || 0;
          const sale = item.salePrice != null ? Number(item.salePrice) : null;
          const unitPrice = sale !== null && sale > 0 && sale < base ? sale : base;
          return {
            id: item.id.toString(),
            productId: item.productId.toString(),
            name: item.name,
            price: unitPrice,
            quantity: item.quantity,
            maxStock: item.stock,
            thumbnail: {
              url: getImageUrl(item.imageUrl),
              altText: item.name
            }
          };
        })}
        onUpdateQuantity={(id, newQuantity) => updateQuantity(id, newQuantity)}
        onRemove={(id) => removeItem(id)}
        onCheckout={() => {
          closeCart();
          router.push('/checkout');
        }}
      />
    </>
  );
};

