import React, { Suspense } from 'react';
import LoginFormContainer from '@/components/auth/LoginFormContainer';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Đăng nhập | TechBite',
  description: 'Chào mừng bạn quay trở lại với TechBite - Nền tảng thương mại điện tử hàng đầu.',
};

export default function LoginPage() {
  return (
    <main className="flex-grow flex items-center justify-center px-4 py-6 md:py-8 relative overflow-hidden">
      {/* Visual Decoration (Editorial Style) */}
      <div className="fixed top-20 left-0 -z-10 opacity-10 pointer-events-none hidden lg:block">
        <div className="text-[20rem] font-extrabold tracking-tighter text-blue-600 leading-none select-none">
          TECH
        </div>
      </div>
      <div className="fixed bottom-0 right-0 -z-10 opacity-5 pointer-events-none hidden lg:block">
        <div className="w-96 h-96 bg-orange-200 rounded-full blur-[120px]"></div>
      </div>

      <Suspense fallback={<div className="text-center p-8 font-medium">Đang tải form đăng nhập...</div>}>
        <LoginFormContainer />
      </Suspense>
    </main>
  );
}
