import React from 'react';
import Link from 'next/link';
import { useCheckout } from '@/components/providers/CheckoutProvider';

const TermsAgreement: React.FC = () => {
  const { isAgreed, setIsAgreed } = useCheckout();

  return (
    <div className="bg-surface-container-lowest p-6 md:p-8 rounded-3xl">
      <label className="flex items-start gap-4 cursor-pointer group">
        <div className="mt-1 flex items-center justify-center">
          <input 
            type="checkbox" 
            className="w-5 h-5 rounded border-outline-variant text-secondary focus:ring-secondary/20 transition-all cursor-pointer"
            checked={isAgreed}
            onChange={(e) => setIsAgreed(e.target.checked)}
            required
          />
        </div>
        <span className="text-sm text-on-surface-variant leading-relaxed">
          Tôi đã đọc và đồng ý với <Link href="#" className="text-secondary font-bold hover:underline">Điều khoản dịch vụ</Link> và <Link href="#" className="text-secondary font-bold hover:underline">Chính sách bảo mật</Link> của TechBite. Tôi hiểu rằng đơn hàng sẽ được xử lý theo các điều khoản này.
        </span>
      </label>
    </div>
  );
};

export default TermsAgreement;

