'use client';

import React from 'react';
import Link from 'next/link';
import InputGroup from '@/components/ui/InputGroup';
import Button from '@/components/ui/Button';
import Image from 'next/image';

interface LoginFormProps {
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  isLoading?: boolean;
  error?: string;
}

const LoginForm: React.FC<LoginFormProps> = ({ onSubmit, isLoading, error }) => {
  return (
    <div className="w-full max-w-[480px] bg-surface-container-lowest rounded-2xl p-10 md:p-12 shadow-[0_40px_80px_-20px_rgba(25,28,29,0.04)] border border-outline-variant/15">
      <div className="text-center mb-10">
        <h1 className="text-[32px] font-extrabold tracking-tight text-on-surface mb-3">Đăng nhập</h1>
        <p className="text-on-surface-variant leading-relaxed">Chào mừng bạn quay trở lại với TechBite</p>
      </div>

      <form onSubmit={onSubmit} className="space-y-6">
        {error && (
          <div className="p-4 bg-error/10 border border-error/20 rounded-xl text-error text-sm font-medium">
            {error}
          </div>
        )}

        <InputGroup
          id="email"
          name="email"
          label="Email"
          type="email"
          placeholder="example@techbite.com"
          leftIcon="mail"
          required
        />

        <InputGroup
          id="password"
          name="password"
          label="Mật khẩu"
          type="password"
          placeholder="••••••••"
          leftIcon="lock"
          required
          rightAction={
            <Link href="#" className="text-sm font-semibold text-secondary hover:underline underline-offset-4">
              Quên mật khẩu?
            </Link>
          }
        />

        <Button type="submit" isLoading={isLoading} className="mt-2">
          Đăng nhập
        </Button>

        <div className="relative py-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-outline-variant/30"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase tracking-widest">
            <span className="bg-surface-container-lowest px-4 text-outline font-bold">Hoặc tiếp tục với</span>
          </div>
        </div>

        <Button type="button" variant="outline" className="gap-3">
          <Image 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuAxJPVxLOAzRMkbp9575PfZSs_fynKuBcrwyNQRc8iMewrc2LuWaHAKY-tLkQPdQETRwjKPtZBUPsDujaEgN3jOUa9hOX7PL6PmRCi_eC4ZnimmHaGRsywvT_z5mwoqSECrTryrXvP3HAZb3K8U5jkhspIBrCqfJIW2bVYBtS57oVrwoEwJHxfyBmoXwbGPXM006lcgdzRHfdbK2LmGFejBANJVf74CES5A_pJ-MtOnDr3wc7A26hOHtWqDgjvG-d_BourkFmDxkpE"
            alt="Google"
            width={20}
            height={20}
          />
          <span className="font-bold text-on-surface-variant">Đăng nhập bằng Google</span>
        </Button>
      </form>

      <div className="mt-10 text-center">
        <p className="text-on-surface-variant">
          Chưa có tài khoản?
          <Link href="/register" className="text-secondary font-bold hover:underline underline-offset-4 ml-1">
            Đăng ký ngay
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginForm;
