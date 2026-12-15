'use client';

import React, { useState, useEffect, useCallback } from 'react';
import ProfileSidebar from './ProfileSidebar';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { fetchOrderDetail, cancelOrder } from '@/lib/api';
import { getImageUrl } from '@/lib/utils';
import Link from 'next/link';
import OrderTrackingTimeline from './OrderTrackingTimeline';
import ChangePasswordModal from './ChangePasswordModal';

interface OrderDetailProps {
  id: string;
}

const OrderDetailContainer: React.FC<OrderDetailProps> = ({ id }) => {
  const router = useRouter();
  const { user: authUser, logout } = useAuth();
  const [order, setOrder] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);

  const loadOrder = useCallback(async () => {
    try {
      const data = await fetchOrderDetail(id);
      setOrder(data);
    } catch (error: any) {
      console.error('Fetch order detail error:', error);
      toast.error(error.message || 'Không thể tải chi tiết đơn hàng');
      router.push('/profile/orders');
    } finally {
      setIsLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleLogout = async () => {
    await logout();
    toast.success('Đã đăng xuất');
  };

  const handleCancelOrder = async () => {
    if (!order || !window.confirm('Bạn có chắc chắn muốn hủy đơn hàng này?')) return;
    setIsCancelling(true);
    try {
      await cancelOrder(order.id);
      toast.success('Đã hủy đơn hàng');
      await loadOrder();
    } catch (error: any) {
      toast.error(error.message || 'Không thể hủy đơn hàng');
    } finally {
      setIsCancelling(false);
    }
  };

  const statusConfig: Record<string, { label: string; className: string; icon: string }> = {
    PENDING: { label: 'Đang xử lý', className: 'bg-amber-50 text-amber-600', icon: 'sync' },
    CONFIRMED: { label: 'Đã xác nhận', className: 'bg-indigo-50 text-indigo-600', icon: 'task_alt' },
    PROCESSING: { label: 'Đang chuẩn bị hàng', className: 'bg-violet-50 text-violet-600', icon: 'inventory_2' },
    SHIPPING: { label: 'Đang giao hàng', className: 'bg-blue-50 text-blue-600', icon: 'local_shipping' },
    DELIVERED: { label: 'Đã giao thành công', className: 'bg-emerald-50 text-emerald-600', icon: 'package_2' },
    CANCELLED: { label: 'Đã hủy', className: 'bg-red-50 text-red-600', icon: 'close' },
    RETURNED: { label: 'Đã trả hàng', className: 'bg-gray-100 text-gray-600', icon: 'assignment_return' },
  };

  const paymentStatusConfig: Record<string, { label: string; className: string }> = {
    PENDING: { label: 'Chờ thanh toán', className: 'bg-surface-container text-outline' },
    UNPAID: { label: 'Chưa thanh toán', className: 'bg-surface-container text-outline' },
    PAID: { label: 'Đã thanh toán', className: 'bg-emerald-100 text-emerald-700 font-bold' },
    FAILED: { label: 'Thanh toán lỗi', className: 'bg-red-100 text-red-700' },
    REFUNDED: { label: 'Đã hoàn tiền', className: 'bg-blue-100 text-blue-700' },
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <span className="material-symbols-outlined animate-spin text-5xl text-primary">progress_activity</span>
          <p className="text-outline font-medium animate-pulse">Đang tải chi tiết đơn hàng...</p>
        </div>
      </div>
    );
  }

  if (!order) return null;

  const currentStatus = statusConfig[order.orderStatus] || statusConfig.PENDING;
  const paymentStatus = paymentStatusConfig[order.paymentStatus] || paymentStatusConfig.PENDING;

  return (
    <div className="flex-1 max-w-7xl mx-auto px-4 lg:px-6 py-6 flex flex-col md:flex-row gap-6">
      <ProfileSidebar 
        userName={authUser?.fullName || order.fullName} 
        onLogout={handleLogout} 
        onChangePassword={() => setIsChangePasswordModalOpen(true)}
        activeTab="orders" 
      />

      <div className="flex-1 min-w-0 flex flex-col gap-5">
        {/* Header with Back Button */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href="/profile/orders" className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center hover:bg-surface-container-high transition-all">
              <span className="material-symbols-outlined text-on-surface text-xl">arrow_back</span>
            </Link>
            <div>
              <h2 className="text-xl md:text-2xl font-black text-on-surface tracking-tight">Chi tiết đơn hàng</h2>
              <p className="text-xs md:text-sm text-outline font-bold flex items-center gap-2">
                #{order.orderCode} 
                <span className="w-1 h-1 rounded-full bg-outline-variant"></span>
                {new Date(order.createdAt).toLocaleDateString('vi-VN')}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className={`px-3.5 py-1.5 rounded-full font-black text-xs uppercase tracking-wider flex items-center gap-1.5 ${currentStatus.className} shadow-sm border border-current/10`}>
              <span className="material-symbols-outlined text-base">{currentStatus.icon}</span>
              {currentStatus.label}
            </div>
            {order.orderStatus === 'PENDING' && (
              <button
                onClick={handleCancelOrder}
                disabled={isCancelling}
                className="px-3.5 py-1.5 rounded-full bg-red-50 text-red-600 font-bold text-xs hover:bg-red-100 transition-colors disabled:opacity-50"
              >
                {isCancelling ? 'Đang hủy...' : 'Hủy đơn hàng'}
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          {/* Left Column: Tracking & Items */}
          <div className="xl:col-span-2 flex flex-col gap-5">
            
            {/* Tracking Timeline Component */}
            <OrderTrackingTimeline 
              currentStatus={order.orderStatus} 
              updatedAt={order.updatedAt}
              statusHistory={order.statusHistory}
              trackingNumber={order.trackingNumber}
            />

            {/* Product Items */}
            <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/10 overflow-hidden shadow-sm">
              <div className="p-5 border-b border-surface-container flex justify-between items-center">
                <h3 className="font-extrabold text-base md:text-lg">Sản phẩm đã đặt</h3>
                <span className="px-2.5 py-0.5 bg-surface-container rounded-full text-xs font-bold text-outline">
                  {order.items.length} mặt hàng
                </span>
              </div>
              
              <div className="divide-y divide-surface-container">
                {order.items.map((item: any) => (
                  <div key={item.id} className="p-4 flex flex-col sm:flex-row items-center gap-4 group hover:bg-surface-container-lowest transition-colors">
                    <div className="w-16 h-16 rounded-xl bg-surface-container flex items-center justify-center overflow-hidden flex-shrink-0 group-hover:scale-105 transition-transform duration-500">
                      {item.productImage ? (
                        <img src={getImageUrl(item.productImage)} alt={item.productName} className="w-full h-full object-cover" />
                      ) : (
                        <span className="material-symbols-outlined text-outline/20 text-3xl">image</span>
                      )}
                    </div>
                    <div className="flex-1 text-center sm:text-left">
                      <h4 className="font-bold text-base text-on-surface mb-0.5 group-hover:text-primary transition-colors">{item.productName}</h4>
                      <div className="flex flex-wrap justify-center sm:justify-start gap-3 text-xs sm:text-sm font-medium">
                        <span className="text-outline">Số lượng: <b className="text-on-surface">{item.quantity}</b></span>
                        <span className="text-outline">Đơn giá: <b className="text-on-surface">{Number(item.unitPrice).toLocaleString('vi-VN')}đ</b></span>
                      </div>
                    </div>
                    <div className="text-right flex flex-col items-center sm:items-end">
                      <p className="text-base font-black text-on-surface">{Number(item.totalPrice).toLocaleString('vi-VN')}đ</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order Totals Summary */}
              <div className="p-5 bg-surface-container-lowest border-t border-surface-container">
                <div className="flex flex-col gap-2 max-w-sm ml-auto text-sm">
                  <div className="flex justify-between items-center text-outline font-medium">
                    <span>Tạm tính</span>
                    <span className="text-on-surface">{Number(order.subtotal).toLocaleString('vi-VN')}đ</span>
                  </div>
                  <div className="flex justify-between items-center text-outline font-medium">
                    <span>Phí vận chuyển</span>
                    <span className="text-on-surface">+{Number(order.shippingFee).toLocaleString('vi-VN')}đ</span>
                  </div>
                  {Number(order.discountAmount) > 0 && (
                    <div className="flex justify-between items-center text-emerald-600 font-bold">
                      <span>Giảm giá</span>
                      <span>-{Number(order.discountAmount).toLocaleString('vi-VN')}đ</span>
                    </div>
                  )}
                  {Number(order.pointsDiscount) > 0 && (
                    <div className="flex justify-between items-center text-emerald-600 font-bold">
                      <span>Trừ điểm ({order.pointsSpent} điểm)</span>
                      <span>-{Number(order.pointsDiscount).toLocaleString('vi-VN')}đ</span>
                    </div>
                  )}
                  <div className="pt-3 mt-1 border-t border-outline-variant/30 flex justify-between items-end">
                    <span className="font-black text-base">Tổng cộng</span>
                    <div className="text-right">
                      <span className="block text-xl font-black text-primary leading-none">{Number(order.totalAmount).toLocaleString('vi-VN')}đ</span>
                      <span className="text-[10px] text-outline font-bold uppercase tracking-widest">Đã bao gồm VAT</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Customer & Payment Info */}
          <div className="flex flex-col gap-5">
            {/* Payment Summary */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-outline-variant/10 shadow-sm flex flex-col gap-4">
              <h3 className="font-extrabold text-base md:text-lg flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary text-lg">payments</span>
                </div>
                Thanh toán
              </h3>
              
              <div className="flex flex-col gap-3">
                <div className="p-3.5 rounded-xl bg-surface-container-low">
                  <p className="text-xs text-outline font-black uppercase tracking-wider mb-0.5">Phương thức</p>
                  <p className="text-sm font-bold text-on-surface">
                    {order.paymentMethod === 'QR_CODE' ? 'Chuyển khoản qua mã QR' : 'Thanh toán khi nhận hàng (COD)'}
                  </p>
                </div>
                
                <div className="p-3.5 rounded-xl bg-surface-container-low flex justify-between items-center">
                  <div>
                    <p className="text-xs text-outline font-black uppercase tracking-wider mb-0.5">Trạng thái</p>
                    <p className={`text-sm font-black ${paymentStatus.className.split(' ')[1]}`}>{paymentStatus.label}</p>
                  </div>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${paymentStatus.className.split(' ')[0]}`}>
                    <span className="material-symbols-outlined text-sm">
                      {order.paymentStatus === 'PAID' ? 'check' : 'pending'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Shipping Info */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-outline-variant/10 shadow-sm flex flex-col gap-4">
              <h3 className="font-extrabold text-base md:text-lg flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-secondary/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-secondary text-lg">local_shipping</span>
                </div>
                Giao hàng
              </h3>
              
              <div className="flex flex-col gap-3.5">
                <div className="flex flex-col gap-0.5">
                  <p className="text-xs text-outline font-black uppercase tracking-wider">Người nhận</p>
                  <p className="font-bold text-on-surface text-base">{order.fullName}</p>
                  <div className="flex items-center gap-2 text-sm text-on-surface/70 font-medium">
                    <span className="material-symbols-outlined text-sm">call</span>
                    {order.phone}
                  </div>
                </div>
                
                <div className="flex flex-col gap-0.5">
                  <p className="text-xs text-outline font-black uppercase tracking-wider">Địa chỉ giao hàng</p>
                  <div className="p-3 rounded-xl bg-surface-container-low mt-1">
                    <p className="text-xs sm:text-sm text-on-surface font-medium leading-relaxed">{order.address}</p>
                  </div>
                </div>

                <div className="flex flex-col gap-0.5">
                  <p className="text-xs text-outline font-black uppercase tracking-wider">Đơn vị vận chuyển</p>
                  <p className="text-sm font-bold text-on-surface">{order.shippingMethod?.name || 'Giao hàng nhanh'}</p>
                </div>

                {order.trackingNumber && (
                  <div className="flex flex-col gap-0.5">
                    <p className="text-xs text-outline font-black uppercase tracking-wider">Mã vận đơn</p>
                    <p className="text-sm font-bold text-on-surface">{order.trackingNumber}</p>
                  </div>
                )}

                {order.notes && (
                  <div className="flex flex-col gap-0.5">
                    <p className="text-xs text-outline font-black uppercase tracking-wider">Ghi chú đơn hàng</p>
                    <p className="text-xs sm:text-sm text-on-surface/80">{order.notes}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Support Box */}
            <div className="bg-primary/5 rounded-2xl p-5 border border-primary/10 flex flex-col gap-3 text-center">
              <span className="material-symbols-outlined text-primary text-3xl">headset_mic</span>
              <h4 className="font-bold text-sm text-on-surface">Cần hỗ trợ?</h4>
              <p className="text-xs text-outline font-medium">Nếu bạn có bất kỳ câu hỏi nào về đơn hàng, vui lòng liên hệ đội ngũ hỗ trợ của chúng tôi.</p>
              <Link
                href="/products"
                className="w-full py-2.5 bg-primary text-white rounded-xl text-xs font-bold hover:shadow-lg hover:shadow-primary/20 transition-all text-center"
              >
                Tiếp tục mua sắm
              </Link>
            </div>
          </div>
        </div>
      </div>

      <ChangePasswordModal
        isOpen={isChangePasswordModalOpen}
        onClose={() => setIsChangePasswordModalOpen(false)}
      />
    </div>
  );
};

export default OrderDetailContainer;
