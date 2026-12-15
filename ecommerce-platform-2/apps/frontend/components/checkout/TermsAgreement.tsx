import React from 'react';
import Link from 'next/link';
import { useCheckout } from '@/components/providers/CheckoutProvider';

const TermsAgreement: React.FC = () => {
  const { isAgreed, setIsAgreed } = useCheckout();

  return (
    <div className="bg-surface-container-lowest p-5 rounded-2xl shadow-sm border border-outline-variant/10">
      <label className="flex items-start gap-3 cursor-pointer group">
        <div className="mt-0.5 flex items-center justify-center">
          <input 
            type="checkbox" 
            className="w-4 h-4 rounded border-outline-variant text-secondary focus:ring-secondary/20 transition-all cursor-pointer"
            checked={isAgreed}
            onChange={(e) => setIsAgreed(e.target.checked)}
            required
          />
        </div>
        <span className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
          Tôi đã đọc và đồng ý với <Link href="#" className="text-secondary font-bold hover:underline">Điều khoản dịch vụ</Link> và <Link href="#" className="text-secondary font-bold hover:underline">Chính sách bảo mật</Link> của TechBite. Tôi hiểu rằng đơn hàng sẽ được xử lý theo các điều khoản này.
        </span>
      </label>
    </div>
  );
};

export default TermsAgreement;

