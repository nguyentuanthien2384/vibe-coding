import React from 'react';
import { useCheckout } from '@/components/providers/CheckoutProvider';

const paymentMethods = [
  { id: 'COD', name: 'COD', icon: 'payments', description: 'Thanh toán khi nhận hàng' },
  { id: 'QR_CODE', name: 'QR Code', icon: 'qr_code_2', description: 'Chuyển khoản qua mã QR' },
];

const PaymentMethodSelector: React.FC = () => {
  const { paymentMethod, setPaymentMethod } = useCheckout();

  return (
    <section className="bg-surface-container-lowest p-5 rounded-2xl shadow-sm">
      <h2 className="text-base font-bold mb-4">Phương thức thanh toán</h2>
      <div className="grid grid-cols-2 gap-3 mb-3">
        {paymentMethods.map((method) => (
          <label key={method.id} className="cursor-pointer group">
            <input 
              type="radio" 
              name="payment" 
              className="sr-only peer" 
              checked={paymentMethod === method.id}
              onChange={() => setPaymentMethod(method.id as any)}
              aria-label={method.name}
            />
            <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-surface-container-high border-2 border-transparent peer-checked:border-secondary peer-checked:bg-secondary-container/30 transition-all text-center h-full">
              <span className={`material-symbols-outlined text-2xl mb-1.5 ${paymentMethod === method.id ? 'text-secondary' : 'text-on-surface-variant'}`}>
                {method.icon}
              </span>
              <span className="text-xs font-bold uppercase tracking-widest block mb-0.5">{method.name}</span>
              <p className="text-[10px] text-on-surface-variant leading-tight">{method.description}</p>
            </div>
          </label>
        ))}
      </div>
      
      <div className="bg-surface-container-low p-3 rounded-xl text-xs text-on-surface-variant flex gap-2.5">
        <span className="material-symbols-outlined text-secondary text-lg">info</span>
        <p>
          {paymentMethod === 'COD' 
            ? 'Bạn sẽ thanh toán trực tiếp cho nhân viên giao hàng khi nhận được kiện hàng của mình.'
            : 'Hệ thống sẽ tạo một mã QR thanh toán động. Đơn hàng của bạn sẽ được xác nhận ngay lập tức sau khi chuyển khoản thành công.'
          }
        </p>
      </div>
    </section>
  );
};

export default PaymentMethodSelector;

