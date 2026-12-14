import React from 'react';
import { useCheckout } from '@/components/providers/CheckoutProvider';

const OrderNotesInput: React.FC = () => {
  const { notes, setNotes } = useCheckout();

  return (
    <section className="bg-surface-container-lowest p-8 md:p-10 rounded-3xl">
      <div className="flex items-center gap-4 mb-8">
        <span className="material-symbols-outlined text-secondary text-3xl">edit_note</span>
        <h2 className="text-2xl font-bold">Ghi chú đơn hàng</h2>
      </div>
      <textarea
        className="w-full bg-surface-container-high border-none rounded-2xl p-6 focus:ring-2 focus:ring-secondary/20 focus:bg-surface-container-lowest transition-all placeholder:text-outline outline-none"
        placeholder="Lời nhắn cho nhân viên giao hàng hoặc lưu ý đặc biệt về đơn hàng..."
        rows={4}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
      />
    </section>
  );
};

export default OrderNotesInput;

