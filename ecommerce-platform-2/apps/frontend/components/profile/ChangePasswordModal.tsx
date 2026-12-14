'use client';

import React, { useState } from 'react';
import { clientFetch } from '@/lib/client-fetch';
import { toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/AuthProvider';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({ isOpen, onClose }) => {
  const router = useRouter();
  const { logout } = useAuth();
  const [formData, setFormData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPasswords, setShowPasswords] = useState({
    old: false,
    new: false,
    confirm: false,
  });

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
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

    if (formData.newPassword !== formData.confirmPassword) {
      setErrors({ confirmPassword: 'Mật khẩu xác nhận không khớp' });
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await clientFetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (response.ok && result.status === 'success') {
        toast.success(result.message || 'Đổi mật khẩu thành công. Vui lòng đăng nhập lại.');
        setFormData({ oldPassword: '', newPassword: '', confirmPassword: '' });
        onClose();
        
        // Logout user after a short delay so they can see the message
        setTimeout(() => {
          logout();
        }, 2000);
      } else {
        if (result.message && typeof result.message === 'string') {
          toast.error(result.message);
        } else if (Array.isArray(result.message)) {
          const newErrors: Record<string, string> = {};
          result.message.forEach((msg: string) => {
             if (msg.includes('cũ')) newErrors.oldPassword = msg;
             if (msg.includes('mới')) newErrors.newPassword = msg;
             if (msg.includes('Xác nhận')) newErrors.confirmPassword = msg;
          });
          setErrors(newErrors);
        } else {
          toast.error('Có lỗi xảy ra, vui lòng thử lại');
        }
      }
    } catch (error) {
      console.error('Change password error:', error);
      toast.error('Lỗi kết nối máy chủ');
    } finally {
      setIsSubmitting(false);
    }
  };

  const togglePassword = (field: keyof typeof showPasswords) => {
    setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }));
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div 
        className="bg-surface w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-white/10 animate-in zoom-in-95 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-8 pt-8 pb-6 border-b border-outline-variant">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-2xl font-extrabold text-on-surface tracking-tight">Đổi mật khẩu</h2>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-surface-variant rounded-full transition-colors"
            >
              <span className="material-symbols-outlined text-on-surface-variant">close</span>
            </button>
          </div>
          <p className="text-on-surface-variant text-sm">Vui lòng nhập mật khẩu hiện tại và mật khẩu mới.</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 flex flex-col gap-6">
          {/* Old Password */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-on-surface-variant ml-1" htmlFor="oldPassword">Mật khẩu hiện tại</label>
            <div className={`relative flex items-center rounded-2xl border-2 transition-all duration-300 ${errors.oldPassword ? 'border-error bg-error/5' : 'border-outline focus-within:border-primary bg-surface-variant/30'}`}>
              <span className={`material-symbols-outlined ml-4 ${errors.oldPassword ? 'text-error' : 'text-on-surface-variant'}`}>lock</span>
              <input
                id="oldPassword"
                name="oldPassword"
                type={showPasswords.old ? 'text' : 'password'}
                value={formData.oldPassword}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full py-4 px-3 bg-transparent outline-none text-on-surface font-medium"
                required
              />
              <button 
                type="button"
                onClick={() => togglePassword('old')}
                className="mr-4 text-on-surface-variant hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined">{showPasswords.old ? 'visibility_off' : 'visibility'}</span>
              </button>
            </div>
            {errors.oldPassword && <p className="text-xs text-error font-medium ml-1">{errors.oldPassword}</p>}
          </div>

          {/* New Password */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-on-surface-variant ml-1" htmlFor="newPassword">Mật khẩu mới</label>
            <div className={`relative flex items-center rounded-2xl border-2 transition-all duration-300 ${errors.newPassword ? 'border-error bg-error/5' : 'border-outline focus-within:border-primary bg-surface-variant/30'}`}>
              <span className={`material-symbols-outlined ml-4 ${errors.newPassword ? 'text-error' : 'text-on-surface-variant'}`}>lock_reset</span>
              <input
                id="newPassword"
                name="newPassword"
                type={showPasswords.new ? 'text' : 'password'}
                value={formData.newPassword}
                onChange={handleChange}
                placeholder="Tối thiểu 6 ký tự"
                className="w-full py-4 px-3 bg-transparent outline-none text-on-surface font-medium"
                required
              />
              <button 
                type="button"
                onClick={() => togglePassword('new')}
                className="mr-4 text-on-surface-variant hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined">{showPasswords.new ? 'visibility_off' : 'visibility'}</span>
              </button>
            </div>
            {errors.newPassword && <p className="text-xs text-error font-medium ml-1">{errors.newPassword}</p>}
          </div>

          {/* Confirm Password */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-on-surface-variant ml-1" htmlFor="confirmPassword">Xác nhận mật khẩu mới</label>
            <div className={`relative flex items-center rounded-2xl border-2 transition-all duration-300 ${errors.confirmPassword ? 'border-error bg-error/5' : 'border-outline focus-within:border-primary bg-surface-variant/30'}`}>
              <span className={`material-symbols-outlined ml-4 ${errors.confirmPassword ? 'text-error' : 'text-on-surface-variant'}`}>verified_user</span>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showPasswords.confirm ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Nhập lại mật khẩu mới"
                className="w-full py-4 px-3 bg-transparent outline-none text-on-surface font-medium"
                required
              />
              <button 
                type="button"
                onClick={() => togglePassword('confirm')}
                className="mr-4 text-on-surface-variant hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined">{showPasswords.confirm ? 'visibility_off' : 'visibility'}</span>
              </button>
            </div>
            {errors.confirmPassword && <p className="text-xs text-error font-medium ml-1">{errors.confirmPassword}</p>}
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
                  Đang xử lý...
                </>
              ) : (
                'Đổi mật khẩu'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChangePasswordModal;
