import React from 'react';
import InputGroup from '../ui/InputGroup';
import { useCheckout } from '@/components/providers/CheckoutProvider';
import AddressSelector from './AddressSelector';

const CustomerInfoForm: React.FC = () => {
  const { customerInfo, setCustomerInfo, selectedAddressId } = useCheckout();

  const handleChange = (field: string, value: string) => {
    setCustomerInfo((prev: any) => ({ ...prev, [field]: value }));
  };

  const isNewAddress = selectedAddressId === 'new';

  return (
    <section className="bg-surface-container-lowest p-5 md:p-6 rounded-2xl shadow-sm border border-outline-variant/10">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-9 h-9 rounded-xl bg-secondary/10 flex items-center justify-center">
          <span className="material-symbols-outlined text-secondary text-xl">local_shipping</span>
        </div>
        <div>
          <h2 className="text-base md:text-lg font-black text-on-surface tracking-tight">Thông tin giao hàng</h2>
          <p className="text-xs text-outline font-medium">Nhập thông tin nhận hàng của bạn</p>
        </div>
      </div>

      <AddressSelector />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InputGroup
          label="Họ và tên"
          placeholder="Nguyễn Văn A"
          className="tracking-wide text-xs font-bold"
          value={customerInfo.fullName}
          onChange={(e) => handleChange('fullName', e.target.value)}
          disabled={!isNewAddress}
        />
        <InputGroup
          label="Địa chỉ Email"
          placeholder="a@example.com"
          type="email"
          className="tracking-wide text-xs font-bold"
          value={customerInfo.email}
          onChange={(e) => handleChange('email', e.target.value)}
          disabled={!isNewAddress && !!customerInfo.email} // email usually stays if logged in
        />
        <InputGroup
          label="Số điện thoại"
          placeholder="090 123 4567"
          type="tel"
          className="tracking-wide text-xs font-bold"
          value={customerInfo.phone}
          onChange={(e) => handleChange('phone', e.target.value)}
          disabled={!isNewAddress}
        />
        
        <div className="md:col-span-2">
          <InputGroup
            label="Địa chỉ nhận hàng"
            placeholder="Số 123, Đường ABC, Quận XYZ..."
            className="tracking-wide text-xs font-bold"
            value={customerInfo.address}
            onChange={(e) => handleChange('address', e.target.value)}
            disabled={!isNewAddress}
          />
        </div>
      </div>

      {!isNewAddress && (
        <div className="mt-4 p-3 bg-primary/5 rounded-xl border border-primary/10 flex items-center gap-2.5">
          <span className="material-symbols-outlined text-primary text-lg">info</span>
          <p className="text-xs font-bold text-primary/80">Bạn đang sử dụng địa chỉ đã lưu. Để thay đổi, vui lòng chọn &ldquo;Sử dụng địa chỉ khác&rdquo; hoặc chỉnh sửa trong trang cá nhân.</p>
        </div>
      )}
    </section>
  );
};

export default CustomerInfoForm;

