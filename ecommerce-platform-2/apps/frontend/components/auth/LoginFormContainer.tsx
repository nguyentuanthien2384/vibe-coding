'use client';

import React from 'react';
import LoginForm from './LoginForm';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import { useAuth } from '@/components/providers/AuthProvider';

const LoginFormContainer: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();

  const callbackUrl = searchParams.get('callbackUrl');

  const loginMutation = useMutation({
    mutationFn: async (formData: any) => {
      const response = await axios.post('/api/auth/login', formData);
      return response.data;
    },
    onSuccess: (data) => {
      // 1. Lưu user vào context
      login(data.data.user);
      
      // 2. Chuyển hướng về callbackUrl hoặc trang chủ
      if (callbackUrl) {
        window.location.href = callbackUrl; // Dùng window.location.href để nhảy qua domain khác (dashboard) nếu cần
      } else {
        router.push('/');
      }
    },
    onError: (error: any) => {
      console.error('Login error:', error);
    }
  });

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email');
    const password = formData.get('password');

    loginMutation.mutate({ email, password });
  };

  return (
    <LoginForm 
      onSubmit={handleLogin} 
      isLoading={loginMutation.isPending} 
      error={loginMutation.error ? (loginMutation.error as any).response?.data?.message || 'Đã có lỗi xảy ra. Vui lòng thử lại.' : undefined} 
    />
  );
};

export default LoginFormContainer;
