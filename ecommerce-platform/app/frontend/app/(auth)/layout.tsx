import React from 'react';

export const metadata = {
  title: 'Xác thực tài khoản - TechBite',
  description: 'Đăng nhập hoặc đăng ký tài khoản TechBite để nhận ưu đãi và mua sắm đồ ăn vặt chạy deadline.',
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      {children}
    </main>
  );
}
