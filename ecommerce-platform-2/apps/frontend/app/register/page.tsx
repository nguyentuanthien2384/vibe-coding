import React from 'react';
import RegisterFormContainer from '@/components/auth/RegisterFormContainer';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Đăng ký tài khoản | TechBite',
  description: 'Tham gia cộng đồng TechBite để nhận nhiều ưu đãi hấp dẫn.',
};

export default function RegisterPage() {

  return (
    <main className="flex-grow flex items-center justify-center px-4 py-6 md:py-8 relative overflow-hidden">
      {/* Visual Decoration (Asymmetric Editorial Style) */}
      <div className="fixed top-20 right-0 -z-10 opacity-10 pointer-events-none hidden lg:block">
        <div className="text-[20rem] font-extrabold tracking-tighter text-secondary leading-none select-none">
          BITE
        </div>
      </div>
      <div className="fixed bottom-0 left-0 -z-10 opacity-5 pointer-events-none hidden lg:block">
        <div className="w-96 h-96 bg-primary-container rounded-full blur-[120px]"></div>
      </div>

      <RegisterFormContainer />
    </main>
  );
}
