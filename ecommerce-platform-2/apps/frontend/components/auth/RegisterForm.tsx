'use client';

import React from 'react';
import InputGroup from '../ui/InputGroup';

interface RegisterFormProps {
  onSubmit: (data: any) => void;
  isLoading?: boolean;
}

const RegisterForm: React.FC<RegisterFormProps> = ({ onSubmit, isLoading }) => {
  const [formData, setFormData] = React.useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form className="space-y-3.5" onSubmit={handleSubmit}>
      <InputGroup
        label="Họ và tên"
        name="fullName"
        placeholder="Nguyễn Văn A"
        value={formData.fullName}
        onChange={handleChange}
        required
      />
      <InputGroup
        label="Email"
        name="email"
        type="email"
        placeholder="example@techbite.vn"
        value={formData.email}
        onChange={handleChange}
        required
      />
      <InputGroup
        label="Số điện thoại"
        name="phone"
        type="tel"
        placeholder="090 123 4567"
        value={formData.phone}
        onChange={handleChange}
        required
      />
      <InputGroup
        label="Mật khẩu"
        name="password"
        type="password"
        placeholder="••••••••"
        value={formData.password}
        onChange={handleChange}
        required
      />
      <InputGroup
        label="Xác nhận mật khẩu"
        name="confirmPassword"
        type="password"
        placeholder="••••••••"
        value={formData.confirmPassword}
        onChange={handleChange}
        required
      />

      <div className="flex items-start gap-2.5 py-1">
        <input
          className="mt-0.5 rounded border-outline-variant text-primary focus:ring-primary"
          id="terms"
          type="checkbox"
          required
        />
        <label className="text-xs text-on-surface-variant leading-relaxed" htmlFor="terms">
          Tôi đồng ý với các{' '}
          <span className="text-secondary font-medium cursor-pointer">Điều khoản dịch vụ</span> và{' '}
          <span className="text-secondary font-medium cursor-pointer">Chính sách bảo mật</span> của TechBite.
        </label>
      </div>

      <button
        className="w-full py-2.5 px-5 rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary font-bold text-sm shadow-[0_12px_24px_-6px_rgba(151,52,0,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
        type="submit"
        disabled={isLoading}
      >
        {isLoading ? 'Đang xử lý...' : 'Đăng ký'}
      </button>
    </form>
  );
};

export default RegisterForm;
