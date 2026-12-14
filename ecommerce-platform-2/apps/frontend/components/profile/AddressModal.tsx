import React, { useState, useEffect } from 'react';
import { Address, CreateAddressPayload } from '@/lib/types';

interface AddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateAddressPayload) => Promise<void>;
  initialData?: Address | null;
  title: string;
}

const AddressModal: React.FC<AddressModalProps> = ({ isOpen, onClose, onSubmit, initialData, title }) => {
  const [formData, setFormData] = useState<CreateAddressPayload>({
    fullName: '',
    phone: '',
    province: '',
    district: '',
    ward: '',
    addressDetail: '',
    isDefault: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        fullName: initialData.fullName,
        phone: initialData.phone,
        province: initialData.province,
        district: initialData.district,
        ward: initialData.ward,
        addressDetail: initialData.addressDetail,
        isDefault: initialData.isDefault,
      });
    } else {
      setFormData({
        fullName: '',
        phone: '',
        province: '',
        district: '',
        ward: '',
        addressDetail: '',
        isDefault: false,
      });
    }
  }, [initialData, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmit(formData);
      onClose();
    } catch (error) {
      console.error('Submit address error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300" 
        onClick={onClose}
      ></div>
      
      <div className="relative w-full max-w-2xl bg-surface-container-lowest rounded-[32px] shadow-2xl border border-outline-variant/10 overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="p-8 border-b border-surface-container flex justify-between items-center bg-surface-container-low">
          <h2 className="text-2xl font-black text-on-surface tracking-tight">{title}</h2>
          <button 
            onClick={onClose}
            className="w-10 h-10 rounded-full hover:bg-surface-container transition-colors flex items-center justify-center text-outline"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-black uppercase tracking-widest text-outline ml-1">Họ và tên</label>
              <input 
                type="text"
                required
                className="px-5 py-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-bold text-on-surface"
                placeholder="Nhập họ tên người nhận"
                value={formData.fullName}
                onChange={e => setFormData({...formData, fullName: e.target.value})}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-black uppercase tracking-widest text-outline ml-1">Số điện thoại</label>
              <input 
                type="tel"
                required
                className="px-5 py-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-bold text-on-surface"
                placeholder="Nhập số điện thoại"
                value={formData.phone}
                onChange={e => setFormData({...formData, phone: e.target.value})}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-black uppercase tracking-widest text-outline ml-1">Tỉnh / Thành phố</label>
              <input 
                type="text"
                required
                className="px-5 py-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-bold text-on-surface"
                placeholder="Ví dụ: Hà Nội"
                value={formData.province}
                onChange={e => setFormData({...formData, province: e.target.value})}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-black uppercase tracking-widest text-outline ml-1">Quận / Huyện</label>
              <input 
                type="text"
                required
                className="px-5 py-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-bold text-on-surface"
                placeholder="Ví dụ: Cầu Giấy"
                value={formData.district}
                onChange={e => setFormData({...formData, district: e.target.value})}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-black uppercase tracking-widest text-outline ml-1">Phường / Xã</label>
              <input 
                type="text"
                required
                className="px-5 py-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-bold text-on-surface"
                placeholder="Ví dụ: Dịch Vọng"
                value={formData.ward}
                onChange={e => setFormData({...formData, ward: e.target.value})}
              />
            </div>

            <div className="flex flex-col gap-2 md:col-span-2">
              <label className="text-xs font-black uppercase tracking-widest text-outline ml-1">Địa chỉ chi tiết</label>
              <textarea 
                required
                rows={3}
                className="px-5 py-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-bold text-on-surface resize-none"
                placeholder="Số nhà, tên đường..."
                value={formData.addressDetail}
                onChange={e => setFormData({...formData, addressDetail: e.target.value})}
              />
            </div>

            <div className="md:col-span-2">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative">
                  <input 
                    type="checkbox" 
                    className="sr-only peer"
                    checked={formData.isDefault}
                    onChange={e => setFormData({...formData, isDefault: e.target.checked})}
                  />
                  <div className="w-12 h-6 bg-surface-container-high rounded-full peer peer-checked:bg-primary transition-all"></div>
                  <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-all peer-checked:translate-x-6"></div>
                </div>
                <span className="text-sm font-bold text-on-surface group-hover:text-primary transition-colors">Đặt làm địa chỉ mặc định</span>
              </label>
            </div>
          </div>

          <div className="mt-10 flex gap-4">
            <button 
              type="button"
              onClick={onClose}
              className="flex-1 py-4 rounded-2xl bg-surface-container text-on-surface font-black hover:bg-surface-container-high transition-all uppercase tracking-widest text-sm"
            >
              Hủy bỏ
            </button>
            <button 
              type="submit"
              disabled={isSubmitting}
              className="flex-[2] py-4 rounded-2xl bg-primary text-white font-black hover:shadow-xl hover:shadow-primary/20 transition-all uppercase tracking-widest text-sm disabled:opacity-50"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="material-symbols-outlined animate-spin">progress_activity</span>
                  Đang lưu...
                </span>
              ) : 'Lưu địa chỉ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddressModal;
