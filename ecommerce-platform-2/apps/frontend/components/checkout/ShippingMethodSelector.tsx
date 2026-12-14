import React from 'react';
import { useCheckout } from '@/components/providers/CheckoutProvider';

const ShippingMethodSelector: React.FC = () => {
  const { shippingMethods, selectedShippingMethod, setSelectedShippingMethod } = useCheckout();

  return (
    <section className="bg-surface-container-lowest p-8 md:p-10 rounded-3xl">
      <div className="flex items-center gap-4 mb-8">
        <span className="material-symbols-outlined text-secondary text-3xl">speed</span>
        <h2 className="text-2xl font-bold">Phương thức vận chuyển</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
            <div className="p-6 rounded-2xl bg-surface-container-low border-2 border-transparent peer-checked:border-secondary peer-checked:bg-secondary-fixed transition-all h-full">
              <div className="flex justify-between items-start mb-4">
                <span className={`material-symbols-outlined text-4xl ${selectedShippingMethod?.id === method.id ? 'text-secondary' : 'text-on-surface-variant'}`}>
                  local_shipping
                </span>
                <span className={`px-3 py-1 rounded-full text-sm font-bold ${Number(method.price) === 0 ? 'bg-surface-container-highest text-on-surface' : 'bg-tertiary-container text-on-tertiary'}`}>
                  {Number(method.price) === 0 ? 'MIỄN PHÍ' : `${Number(method.price).toLocaleString('vi-VN')}đ`}
                </span>
              </div>
              <h3 className="font-bold text-lg mb-1">{method.name}</h3>
              <p className="text-sm text-on-surface-variant">Dự kiến: {method.estimatedDays}</p>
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

