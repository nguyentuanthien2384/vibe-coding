'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { useAuthInit } from '@/hooks/use-auth-init';
import { Header } from './header';
import { Footer } from './footer';
import { CartDrawer } from '../cart/cart-drawer';
import { Toast } from '../ui/toast';
import { RouteProgressBar } from '../ui/route-progress-bar';

interface RootStorefrontShellProps {
  children: ReactNode;
}

/**
 * Persistent root shell keeping Header, Footer, CartDrawer, Toast, and Auth hydration
 * mounted across client-side route transitions to prevent flicker and layout shifts.
 */
export function RootStorefrontShell({ children }: RootStorefrontShellProps) {
  const pathname = usePathname();
  useAuthInit();

  const isCheckoutRoute = pathname === '/checkout' || pathname.startsWith('/checkout/');

  if (isCheckoutRoute) {
    return (
      <>
        <RouteProgressBar />
        {children}
        <Toast />
      </>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 pb-16 font-sans text-slate-900 antialiased md:pb-0">
      <RouteProgressBar />
      <Header />
      <div className="flex-1 flex flex-col">{children}</div>
      <Footer />
      <CartDrawer />
      <Toast />
    </div>
  );
}
