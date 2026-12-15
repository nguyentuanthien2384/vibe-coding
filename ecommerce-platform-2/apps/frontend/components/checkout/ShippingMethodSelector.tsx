import React from 'react';
import { useCheckout } from '@/components/providers/CheckoutProvider';

const ShippingMethodSelector: React.FC = () => {
  const { shippingMethods, selectedShippingMethod, setSelectedShippingMethod } = useCheckout();

  return (
    <section className="bg-surface-container-lowest p-5 md:p-6 rounded-2xl shadow-sm border border-outline-variant/10">
      <div className="flex items-center gap-3 mb-4">
        <span className="material-symbols-outlined text-secondary text-2xl">speed</span>
        <h2 className="text-base md:text-lg font-bold">Phương thức vận chuyển</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {shippingMethods.map((method) => (
          <label key={method.id} className="relative group cursor-pointer">
            <input 
              type="radio" 
              name="shipping" 
              className="peer sr-only" 
              checked={selectedShippingMethod?.id === method.id}
              onChange={() => setSelectedShippingMethod(method)}
              aria-label={method.name}
            />
            <div className="p-4 rounded-xl bg-surface-container-low border-2 border-transparent peer-checked:border-secondary peer-checked:bg-secondary-fixed transition-all h-full">
              <div className="flex justify-between items-start mb-2.5">
                <span className={`material-symbols-outlined text-2xl ${selectedShippingMethod?.id === method.id ? 'text-secondary' : 'text-on-surface-variant'}`}>
                  local_shipping
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${Number(method.price) === 0 ? 'bg-surface-container-highest text-on-surface' : 'bg-tertiary-container text-on-tertiary'}`}>
                  {Number(method.price) === 0 ? 'MIỄN PHÍ' : `${Number(method.price).toLocaleString('vi-VN')}đ`}
                </span>
              </div>
              <h3 className="font-bold text-sm md:text-base mb-0.5">{method.name}</h3>
              <p className="text-xs text-on-surface-variant">Dự kiến: {method.estimatedDays}</p>
            </div>
          </label>
        ))}
        {shippingMethods.length === 0 && (
          <div className="col-span-2 py-8 text-center text-on-surface-variant">
            Đang tải phương thức vận chuyển...
          </div>
        )}
      </div>
    </section>
  );
};

export default ShippingMethodSelector;

