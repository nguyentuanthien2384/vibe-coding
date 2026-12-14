'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';

interface PaymentResultModalProps {
  isOpen: boolean;
  paymentMethod: 'COD' | 'QR_CODE';
  orderCode: string;
  paymentUrl: string | null;
  onClose: () => void;
}

const COUNTDOWN_SECONDS = 300; // 5 minutes

const PaymentResultModal: React.FC<PaymentResultModalProps> = ({
  isOpen,
  paymentMethod,
  orderCode,
  paymentUrl,
  onClose,
}) => {
  const router = useRouter();
  const [timeLeft, setTimeLeft] = useState(COUNTDOWN_SECONDS);
  const [isExpired, setIsExpired] = useState(false);

  // Reset countdown whenever modal opens
  useEffect(() => {
    if (isOpen && paymentMethod === 'QR_CODE') {
      setTimeLeft(COUNTDOWN_SECONDS);
      setIsExpired(false);
    }
  }, [isOpen, paymentMethod]);

  // Countdown timer
  useEffect(() => {
    if (!isOpen || paymentMethod !== 'QR_CODE' || isExpired) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsExpired(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, paymentMethod, isExpired]);

  const handleConfirm = useCallback(async () => {
    if (paymentMethod === 'QR_CODE') {
      if (isExpired) return;
      try {
        const apiBase =
          process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';
        await fetch(`${apiBase}/orders/${orderCode}/notify-payment`, {
          method: 'POST',
        });
      } catch (err) {
        console.error('Failed to notify payment:', err);
      }
    }
    onClose();
    router.push(`/checkout/success?orderCode=${orderCode}`);
  }, [onClose, router, orderCode, paymentMethod, isExpired]);

  const handleDownloadQR = useCallback(async () => {
    if (!paymentUrl) return;
    try {
      const response = await fetch(paymentUrl);
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = `qr-${orderCode}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Release memory
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch {
      // Fallback: open in new tab if fetch fails (e.g. CORS)
      window.open(paymentUrl, '_blank');
    }
  }, [paymentUrl, orderCode]);


  const minutes = Math.floor(timeLeft / 60).toString().padStart(2, '0');
  const seconds = (timeLeft % 60).toString().padStart(2, '0');

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Kết quả thanh toán"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={paymentMethod === 'COD' ? onClose : undefined}
      />

      {/* Modal Panel */}
      <div className="relative z-10 w-full max-w-md bg-surface-container-lowest rounded-3xl shadow-2xl overflow-hidden animate-[fadeInScale_0.25s_ease-out]">

        {paymentMethod === 'COD' ? (
          /* ─── COD Modal ─── */
          <div className="p-10 text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-tertiary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-5xl text-tertiary">local_shipping</span>
            </div>
            <h2 className="text-2xl font-bold mb-3 text-on-surface">Đặt hàng thành công! 🎉</h2>
            <p className="text-on-surface-variant mb-2">
              Mã đơn hàng của bạn:
            </p>
            <p className="text-2xl font-extrabold text-[#ff8c42] tracking-widest mb-4">{orderCode}</p>
            <div className="bg-surface-container rounded-2xl p-4 mb-8 text-sm text-on-surface-variant leading-relaxed">
              <span className="material-symbols-outlined text-secondary align-middle mr-1" style={{fontSize:'18px'}}>info</span>
              Thanh toán <strong>trực tiếp cho shipper</strong> khi nhận hàng. Chúng tôi sẽ liên hệ xác nhận đơn hàng trong thời gian sớm nhất.
            </div>
            <button
              id="cod-confirm-btn"
              onClick={handleConfirm}
              className="w-full py-4 rounded-full bg-[#ff8c42] hover:bg-[#c04400] text-white font-bold text-lg transition-colors shadow-lg shadow-orange-200/50"
            >
              Xem chi tiết đơn hàng
            </button>
          </div>
        ) : (
          /* ─── QR Code Modal ─── */
          <div className="p-8 text-center">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-on-surface">Quét QR để thanh toán</h2>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-surface-container transition-colors"
                aria-label="Đóng"
              >
                <span className="material-symbols-outlined text-on-surface-variant">close</span>
              </button>
            </div>

            {/* Order Code */}
            <p className="text-sm text-on-surface-variant mb-4">
              Mã đơn hàng: <span className="font-bold text-on-surface">{orderCode}</span>
            </p>

            {/* QR Code Display */}
            <div className="relative mx-auto w-56 h-56 mb-5 rounded-2xl bg-white p-2 shadow-lg">
              {paymentUrl ? (
                <img
                  src={paymentUrl}
                  alt="QR Code thanh toán"
                  className="w-full h-full object-contain rounded-xl"
                />
              ) : (
                // Fallback: Generate VietQR-style placeholder
                <div className="w-full h-full flex flex-col items-center justify-center bg-surface-container rounded-xl">
                  <span className="material-symbols-outlined text-5xl text-on-surface-variant">qr_code_2</span>
                  <p className="text-xs text-on-surface-variant mt-2">Mã QR</p>
                </div>
              )}

              {/* Expired overlay */}
              {isExpired && (
                <div className="absolute inset-0 rounded-2xl bg-black/70 flex flex-col items-center justify-center">
                  <span className="material-symbols-outlined text-4xl text-white mb-2">timer_off</span>
                  <p className="text-white font-bold text-sm">Mã đã hết hạn</p>
                </div>
              )}
            </div>

            {/* Countdown */}
            {!isExpired ? (
              <div className="flex items-center justify-center gap-2 mb-5">
                <span className="material-symbols-outlined text-secondary text-lg">timer</span>
                <span className="text-on-surface-variant text-sm">Mã hết hạn sau:</span>
                <span className="font-mono font-bold text-lg text-on-surface">
                  {minutes}:{seconds}
                </span>
              </div>
            ) : (
              <p className="text-error text-sm mb-5 font-medium">
                Mã QR đã hết hạn. Vui lòng đặt lại đơn hàng.
              </p>
            )}

            {/* Amount hint */}
            <div className="bg-surface-container rounded-2xl p-4 mb-6 text-sm text-on-surface-variant leading-relaxed text-left">
              <span className="material-symbols-outlined text-secondary align-middle mr-1" style={{fontSize:'16px'}}>info</span>
              Sử dụng app ngân hàng hoặc ví điện tử để quét mã. Sau khi chuyển khoản, bấm <strong>&ldquo;Đã thanh toán&rdquo;</strong> để hệ thống đối soát và xác nhận đơn hàng.
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              {paymentUrl && !isExpired && (
                <button
                  id="download-qr-btn"
                  onClick={handleDownloadQR}
                  className="flex-1 py-3 rounded-full border-2 border-secondary text-secondary font-bold text-sm hover:bg-secondary-container transition-colors flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-base">download</span>
                  Tải QR
                </button>
              )}
              <button
                id="qr-confirm-paid-btn"
                onClick={handleConfirm}
                disabled={isExpired}
                className="flex-1 py-3 rounded-full bg-[#ff8c42] hover:bg-[#c04400] text-white font-bold text-sm transition-colors shadow-lg shadow-orange-200/50 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                Đã thanh toán
              </button>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes fadeInScale {
          from { opacity: 0; transform: scale(0.92); }
          to   { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
};

export default PaymentResultModal;
