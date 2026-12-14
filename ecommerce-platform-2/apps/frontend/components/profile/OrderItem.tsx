import React, { useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/components/providers/CartProvider';
import { fetchOrderDetail } from '@/lib/api';
import { toast } from 'react-hot-toast';

export interface OrderBrief {
  id: string; // This is orderCode
  dbId: number;
  orderDate: string;
  totalAmount: number;
  status: 'PENDING' | 'CONFIRMED' | 'SHIPPING' | 'DELIVERED' | 'CANCELLED';
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
}

interface OrderItemProps {
  order: OrderBrief;
}

const OrderItem: React.FC<OrderItemProps> = ({ order }) => {
  const { addItem, openCart } = useCart();
  const [isReordering, setIsReordering] = useState(false);

  const statusConfig = {
    PENDING: { label: 'Đang xử lý', className: 'bg-amber-50 text-amber-600', icon: 'sync' },
    CONFIRMED: { label: 'Đã xác nhận', className: 'bg-indigo-50 text-indigo-600', icon: 'task_alt' },
    SHIPPING: { label: 'Đang giao hàng', className: 'bg-blue-50 text-blue-600', icon: 'local_shipping' },
    DELIVERED: { label: 'Đã giao thành công', className: 'bg-emerald-50 text-emerald-600', icon: 'package_2' },
    CANCELLED: { label: 'Đã hủy', className: 'bg-red-50 text-red-600', icon: 'close' },
  };

  const paymentStatusConfig = {
    PENDING: { label: 'Chờ thanh toán', className: 'bg-surface-container text-outline' },
    PAID: { label: 'Đã thanh toán', className: 'bg-emerald-100 text-emerald-700 font-bold' },
    FAILED: { label: 'Thanh toán lỗi', className: 'bg-red-100 text-red-700' },
    REFUNDED: { label: 'Đã hoàn tiền', className: 'bg-blue-100 text-blue-700' },
  };

  const config = statusConfig[order.status] || statusConfig.PENDING;
  const paymentConfig = paymentStatusConfig[order.paymentStatus] || paymentStatusConfig.PENDING;

  const handleReorder = async () => {
    setIsReordering(true);
    const loadingToast = toast.loading('Đang chuẩn bị sản phẩm...');
    try {
      const orderDetail = await fetchOrderDetail(order.dbId.toString());
      
      if (!orderDetail.items || orderDetail.items.length === 0) {
        throw new Error('Đơn hàng không có sản phẩm nào');
      }

      for (const item of orderDetail.items) {
        await addItem(item.productId, item.quantity);
      }

      toast.success('Đã thêm các sản phẩm vào giỏ hàng', { id: loadingToast });
      openCart();
    } catch (error: any) {
      console.error('Reorder error:', error);
      toast.error(error.message || 'Không thể thực hiện mua lại', { id: loadingToast });
    } finally {
      setIsReordering(false);
    }
  };

  return (
    <div className="bg-surface-container-lowest rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-lg hover:shadow-black/5 transition-all group border border-transparent hover:border-outline-variant/10">
      <div className="flex items-center gap-6">
        <div className="w-16 h-16 rounded-xl bg-surface-container flex items-center justify-center group-hover:bg-primary/10 transition-colors">
          <span className="material-symbols-outlined text-primary text-3xl">
            {config.icon}
          </span>
        </div>
        <div>
          <h4 className="font-bold text-lg text-on-surface">#{order.id}</h4>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-sm text-outline font-medium">{order.orderDate}</p>
            <span className="text-outline/30">•</span>
            <div className={`px-2 py-0.5 rounded-md text-[10px] uppercase tracking-wider font-black ${paymentConfig.className}`}>
              {paymentConfig.label}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-2">
        <span className="text-xl font-extrabold text-on-surface">
          {order.totalAmount.toLocaleString('vi-VN')} đ
        </span>
        <span className={`px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-widest ${config.className}`}>
          {config.label}
        </span>
      </div>
      <div className="flex items-center gap-3">
        {order.status === 'DELIVERED' ? (
          <button 
            onClick={handleReorder}
            disabled={isReordering}
            className="px-6 py-3 rounded-xl bg-primary text-white font-bold text-sm transition-all hover:shadow-lg hover:shadow-primary/20 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isReordering ? (
              <span className="material-symbols-outlined text-sm animate-spin">progress_activity</span>
            ) : (
              <span className="material-symbols-outlined text-sm">reorder</span>
            )}
            {isReordering ? 'Đang xử lý...' : 'Mua lại'}
          </button>
        ) : order.status === 'CANCELLED' ? (
          <Link 
            href={`/profile/orders/${order.dbId}`}
            className="px-6 py-3 rounded-xl bg-surface-container text-outline font-bold text-sm transition-all hover:bg-surface-container-high flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-sm">history</span>
            Xem lại
          </Link>
        ) : (
          <Link 
            href={`/profile/orders/${order.dbId}`}
            className={`px-6 py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
              order.status === 'SHIPPING' 
                ? 'bg-blue-600 text-white hover:shadow-lg hover:shadow-blue-600/20' 
                : 'border border-outline-variant text-on-surface hover:bg-surface-container'
            }`}
          >
            <span className="material-symbols-outlined text-sm">
              {order.status === 'SHIPPING' ? 'local_shipping' : 'visibility'}
            </span>
            {order.status === 'SHIPPING' ? 'Theo dõi giao hàng' : 'Xem chi tiết'}
          </Link>
        )}
      </div>
    </div>
  );
};

export default OrderItem;
