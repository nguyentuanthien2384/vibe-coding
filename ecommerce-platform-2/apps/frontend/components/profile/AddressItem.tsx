import React from 'react';
import { Address } from '@/lib/types';

interface AddressItemProps {
  address: Address;
  onEdit: (address: Address) => void;
  onDelete: (id: number) => void;
  onSetDefault: (id: number) => void;
}

const AddressItem: React.FC<AddressItemProps> = ({ address, onEdit, onDelete, onSetDefault }) => {
  return (
    <div className={`p-4 rounded-xl border transition-all duration-300 ${
      address.isDefault 
        ? 'bg-primary/5 border-primary/20 shadow-md shadow-primary/5' 
        : 'bg-surface-container-lowest border-outline-variant/10 hover:border-primary/20'
    }`}>
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2.5">
          <h4 className="font-black text-base text-on-surface">{address.fullName}</h4>
          {address.isDefault && (
            <span className="px-2.5 py-0.5 bg-primary text-white text-[10px] font-black uppercase tracking-widest rounded-md">
              Mặc định
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => onEdit(address)}
            className="w-9 h-9 rounded-xl bg-surface-container flex items-center justify-center text-outline hover:bg-primary/10 hover:text-primary transition-all"
            title="Sửa"
          >
            <span className="material-symbols-outlined text-xl">edit</span>
          </button>
          {!address.isDefault && (
            <button 
              onClick={() => onDelete(address.id)}
              className="w-9 h-9 rounded-xl bg-surface-container flex items-center justify-center text-outline hover:bg-red-50 hover:text-red-500 transition-all"
              title="Xóa"
            >
              <span className="material-symbols-outlined text-xl">delete</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        <div className="flex items-center gap-3 text-outline font-medium">
          <span className="material-symbols-outlined text-lg">call</span>
          <span>{address.phone}</span>
        </div>
        <div className="flex items-start gap-3 text-outline font-medium leading-relaxed">
          <span className="material-symbols-outlined text-lg mt-0.5">location_on</span>
          <span>
            {address.addressDetail}<br />
            {address.ward}, {address.district}, {address.province}
          </span>
        </div>
      </div>

      {!address.isDefault && (
        <button 
          onClick={() => onSetDefault(address.id)}
          className="mt-4 w-full py-2 rounded-xl border border-outline-variant text-outline text-xs font-bold hover:bg-surface-container hover:text-on-surface transition-all uppercase tracking-widest"
        >
          Thiết lập mặc định
        </button>
      )}
    </div>
  );
};

export default AddressItem;
