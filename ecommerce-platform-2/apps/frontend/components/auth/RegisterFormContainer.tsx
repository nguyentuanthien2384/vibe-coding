'use client';

import React from 'react';
import RegisterForm from './RegisterForm';
import Link from 'next/link';
import { register } from '@/lib/api';
import { useAuth } from '../providers/AuthProvider';
import { useRouter } from 'next/navigation';

const RegisterFormContainer: React.FC = () => {
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const { login } = useAuth();
  const router = useRouter();

  const handleRegister = async (data: any) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await register(data);
      
      // Đăng nhập tự động sau khi đăng ký thành công
      if (response.data && response.data.user) {
        login(response.data.user);
        // Chuyển hướng về trang chủ hoặc trang cá nhân
        router.push('/');
      } else {
        setError('Đăng ký thành công nhưng không thể tự động đăng nhập.');
      }
    } catch (err: any) {
      console.error('Registration error:', err);
      setError(err.message || 'Có lỗi xảy ra trong quá trình đăng ký. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[440px] bg-surface-container-lowest rounded-xl p-6 md:p-7 shadow-[0_40px_40px_-15px_rgba(25,28,29,0.04)] relative z-10">
      <div className="mb-5 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-on-surface mb-1">Tạo tài khoản</h1>
        <p className="text-on-surface-variant text-sm">Tham gia cộng đồng công nghệ TechBite ngay hôm nay.</p>
      </div>
      
      {error && (
        <div className="mb-4 p-3 bg-error-container text-error rounded-xl text-xs sm:text-sm font-medium">
          {error}
        </div>
      )}

      <RegisterForm onSubmit={handleRegister} isLoading={isLoading} />

      <div className="mt-5 text-center">
        <p className="text-on-surface-variant text-sm">
          Đã có tài khoản?{' '}
          <Link href="/login" className="text-secondary font-bold hover:underline ml-1">
            Đăng nhập ngay
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterFormContainer;
