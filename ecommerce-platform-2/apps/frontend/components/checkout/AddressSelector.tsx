import React from 'react';
import { useCheckout } from '@/components/providers/CheckoutProvider';
import { Address } from '@/lib/types';

const AddressSelector: React.FC = () => {
  const { addresses, selectedAddressId, setSelectedAddressId } = useCheckout();

  if (addresses.length === 0) return null;

  return (
    <div className="mb-5">
      <label className="text-xs font-black uppercase tracking-widest text-outline ml-1 block mb-2.5">Chọn địa chỉ đã lưu</label>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {addresses.map((addr: Address) => (
          <div 
            key={addr.id}
            onClick={() => setSelectedAddressId(addr.id)}
            className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
              selectedAddressId === addr.id 
                ? 'border-primary bg-primary/5 shadow-sm' 
                : 'border-outline-variant/30 bg-surface-container-low hover:border-primary/50'
            }`}
          >
            <div className="flex justify-between items-start mb-1.5">
              <h4 className="font-bold text-sm text-on-surface">{addr.fullName}</h4>
              {selectedAddressId === addr.id && (
                <span className="material-symbols-outlined text-primary text-lg">check_circle</span>
              )}
            </div>
            <p className="text-xs text-outline font-medium mb-0.5">{addr.phone}</p>
            <p className="text-xs text-outline font-medium line-clamp-2">
              {addr.addressDetail}, {addr.ward}, {addr.district}, {addr.province}
            </p>
          </div>
        ))}
        
        <div 
          onClick={() => setSelectedAddressId('new')}
          className={`p-3.5 rounded-xl border-2 border-dashed cursor-pointer transition-all flex flex-col items-center justify-center gap-1.5 ${
            selectedAddressId === 'new' 
              ? 'border-primary bg-primary/5 shadow-sm' 
              : 'border-outline-variant/30 bg-surface-container-low hover:border-primary/50'
          }`}
        >
          <span className="material-symbols-outlined text-outline text-xl">add_location_alt</span>
          <span className="text-xs font-bold text-outline">Sử dụng địa chỉ khác</span>
        </div>
      </div>
    </div>
  );
};

export default AddressSelector;
