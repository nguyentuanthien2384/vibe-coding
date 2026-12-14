'use client';

import React from 'react';
import LoginForm from './LoginForm';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import axios, { AxiosError } from 'axios';
import { useAuth } from '@/components/providers/AuthProvider';

function getSafeCallbackUrl(rawUrl: string | null): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  // Allow safe relative paths (not protocol-relative `//`)
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const dashOrigin =
      process.env.NEXT_PUBLIC_DASH_URL || 'http://localhost:3002';
    const allowedOrigins = new Set([
      window.location.origin,
      new URL(dashOrigin).origin,
    ]);
    if (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      allowedOrigins.has(parsed.origin)
    ) {
      return parsed.toString();
    }
  } catch {
    return null;
  }

  return null;
}

const LoginFormContainer: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();

  const callbackUrl = searchParams.get('callbackUrl');

  const loginMutation = useMutation({
    mutationFn: async (formData: { email: string; password: string }) => {
      const response = await axios.post('/api/auth/login', formData);
      return response.data;
    },
    onSuccess: (data) => {
      login(data.data.user);

      const safeUrl = getSafeCallbackUrl(callbackUrl);
      if (safeUrl) {
        if (safeUrl.startsWith('/')) {
          router.push(safeUrl);
        } else {
          window.location.href = safeUrl;
        }
      } else {
        router.push('/');
      }
    },
    onError: (error: unknown) => {
      console.error('Login error:', error);
    },
  });

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const email = String(formData.get('email') || '');
    const password = String(formData.get('password') || '');

    loginMutation.mutate({ email, password });
  };

  const errorMessage = loginMutation.error
    ? (loginMutation.error as AxiosError<{ message?: string | string[] }>)
        .response?.data?.message
    : undefined;

  return (
    <LoginForm
      onSubmit={handleLogin}
      isLoading={loginMutation.isPending}
      error={
        errorMessage
          ? Array.isArray(errorMessage)
            ? errorMessage.join(', ')
            : errorMessage
          : loginMutation.error
            ? 'Đã có lỗi xảy ra. Vui lòng thử lại.'
            : undefined
      }
    />
  );
};

export default LoginFormContainer;
