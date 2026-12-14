'use client';

import React, { useState, useEffect } from 'react';
import { clientFetch } from '@/lib/client-fetch';
import { toast } from 'react-hot-toast';

interface User {
  fullName: string;
  email: string;
  phone: string;
}

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onSuccess: (updatedUser: User) => void;
}

const EditProfileModal: React.FC<EditProfileModalProps> = ({ isOpen, onClose, user, onSuccess }) => {
  const [formData, setFormData] = useState({
    fullName: user.fullName,
    email: user.email,
    phone: user.phone || '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      setFormData({
        fullName: user.fullName,
        email: user.email,
        phone: user.phone || '',
      });
      setErrors({});
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrors({});

    try {
      const payload = {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        ...(formData.phone.trim() ? { phone: formData.phone.trim() } : {}),
      };
      const response = await clientFetch('/api/auth/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (response.ok && result.status === 'success') {
        toast.success(result.message || 'Cập nhật thành công');
        onSuccess(result.data);
      } else {
        if (result.message && typeof result.message === 'string') {
          toast.error(result.message);
        } else if (Array.isArray(result.message)) {
          // NestJS validation errors
          const newErrors: Record<string, string> = {};
          result.message.forEach((msg: string) => {
             if (msg.includes('Họ tên')) newErrors.fullName = msg;
             if (msg.includes('Email')) newErrors.email = msg;
             if (msg.includes('Số điện thoại')) newErrors.phone = msg;
          });
          setErrors(newErrors);
        } else {
          toast.error('Có lỗi xảy ra, vui lòng thử lại');
        }
      }
    } catch (error) {
      console.error('Update profile error:', error);
      toast.error('Lỗi kết nối máy chủ');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div 
        className="bg-surface w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-white/10 animate-in zoom-in-95 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-8 pt-8 pb-6 border-b border-outline-variant">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-2xl font-extrabold text-on-surface tracking-tight">Sửa thông tin cá nhân</h2>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-surface-variant rounded-full transition-colors"
            >
              <span className="material-symbols-outlined text-on-surface-variant">close</span>
            </button>
          </div>
          <p className="text-on-surface-variant text-sm">Cập nhật thông tin của bạn để có trải nghiệm tốt nhất.</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-on-surface-variant ml-1" htmlFor="fullName">Họ và tên</label>
            <div className={`relative flex items-center rounded-2xl border-2 transition-all duration-300 ${errors.fullName ? 'border-error bg-error/5' : 'border-outline focus-within:border-primary bg-surface-variant/30'}`}>
              <span className={`material-symbols-outlined ml-4 ${errors.fullName ? 'text-error' : 'text-on-surface-variant'}`}>person</span>
              <input
                id="fullName"
                name="fullName"
                type="text"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Nhập họ tên đầy đủ"
                className="w-full py-4 px-3 bg-transparent outline-none text-on-surface font-medium placeholder:text-on-surface-variant/50"
                required
              />
            </div>
            {errors.fullName && <p className="text-xs text-error font-medium ml-1">{errors.fullName}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-on-surface-variant ml-1" htmlFor="email">Email</label>
            <div className={`relative flex items-center rounded-2xl border-2 transition-all duration-300 ${errors.email ? 'border-error bg-error/5' : 'border-outline focus-within:border-primary bg-surface-variant/30'}`}>
              <span className={`material-symbols-outlined ml-4 ${errors.email ? 'text-error' : 'text-on-surface-variant'}`}>mail</span>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Nhập địa chỉ email"
                className="w-full py-4 px-3 bg-transparent outline-none text-on-surface font-medium placeholder:text-on-surface-variant/50"
                required
              />
            </div>
            {errors.email && <p className="text-xs text-error font-medium ml-1">{errors.email}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-on-surface-variant ml-1" htmlFor="phone">Số điện thoại</label>
            <div className={`relative flex items-center rounded-2xl border-2 transition-all duration-300 ${errors.phone ? 'border-error bg-error/5' : 'border-outline focus-within:border-primary bg-surface-variant/30'}`}>
              <span className={`material-symbols-outlined ml-4 ${errors.phone ? 'text-error' : 'text-on-surface-variant'}`}>call</span>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Nhập số điện thoại"
                className="w-full py-4 px-3 bg-transparent outline-none text-on-surface font-medium placeholder:text-on-surface-variant/50"
              />
            </div>
            {errors.phone && <p className="text-xs text-error font-medium ml-1">{errors.phone}</p>}
          </div>

          <div className="flex gap-4 mt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-4 rounded-2xl border-2 border-outline text-on-surface font-bold hover:bg-surface-variant transition-all duration-300 active:scale-95"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-[2] py-4 rounded-2xl bg-primary text-on-primary font-bold shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all duration-300 active:scale-95 disabled:opacity-70 disabled:pointer-events-none flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <span className="material-symbols-outlined animate-spin text-xl">progress_activity</span>
                  Đang cập nhật...
                </>
              ) : (
                'Lưu thay đổi'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfileModal;
