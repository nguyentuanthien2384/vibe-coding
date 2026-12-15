import React from 'react';
import { useCheckout } from '@/components/providers/CheckoutProvider';

const OrderNotesInput: React.FC = () => {
  const { notes, setNotes } = useCheckout();

  return (
    <section className="bg-surface-container-lowest p-5 md:p-6 rounded-2xl shadow-sm border border-outline-variant/10">
      <div className="flex items-center gap-3 mb-4">
        <span className="material-symbols-outlined text-secondary text-2xl">edit_note</span>
        <h2 className="text-base md:text-lg font-bold">Ghi chú đơn hàng</h2>
      </div>
      <textarea
        className="w-full bg-surface-container-high border-none rounded-xl p-3.5 text-sm focus:ring-2 focus:ring-secondary/20 focus:bg-surface-container-lowest transition-all placeholder:text-outline outline-none"
        placeholder="Lời nhắn cho nhân viên giao hàng hoặc lưu ý đặc biệt về đơn hàng..."
        rows={3}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
      />
    </section>
  );
};

export default OrderNotesInput;

