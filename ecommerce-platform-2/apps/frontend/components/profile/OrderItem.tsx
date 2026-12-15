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
  status: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPING' | 'DELIVERED' | 'CANCELLED' | 'RETURNED';
  paymentStatus: 'PENDING' | 'UNPAID' | 'PAID' | 'FAILED' | 'REFUNDED';
}

interface OrderItemProps {
  order: OrderBrief;
}

const OrderItem: React.FC<OrderItemProps> = ({ order }) => {
  const { addItem, openCart } = useCart();
  const [isReordering, setIsReordering] = useState(false);

  const statusConfig: Record<OrderBrief['status'], { label: string; className: string; icon: string }> = {
    PENDING: { label: 'Đang xử lý', className: 'bg-amber-50 text-amber-600', icon: 'sync' },
    CONFIRMED: { label: 'Đã xác nhận', className: 'bg-indigo-50 text-indigo-600', icon: 'task_alt' },
    PROCESSING: { label: 'Đang chuẩn bị hàng', className: 'bg-violet-50 text-violet-600', icon: 'inventory_2' },
    SHIPPING: { label: 'Đang giao hàng', className: 'bg-blue-50 text-blue-600', icon: 'local_shipping' },
    DELIVERED: { label: 'Đã giao thành công', className: 'bg-emerald-50 text-emerald-600', icon: 'package_2' },
    CANCELLED: { label: 'Đã hủy', className: 'bg-red-50 text-red-600', icon: 'close' },
    RETURNED: { label: 'Đã trả hàng', className: 'bg-gray-100 text-gray-600', icon: 'assignment_return' },
  };

  const paymentStatusConfig: Record<OrderBrief['paymentStatus'], { label: string; className: string }> = {
    PENDING: { label: 'Chờ thanh toán', className: 'bg-surface-container text-outline' },
    UNPAID: { label: 'Chưa thanh toán', className: 'bg-surface-container text-outline' },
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

      const validItems = orderDetail.items.filter(
        (item: { productId?: number | null; quantity: number }) => item.productId != null,
      );
      if (validItems.length === 0) {
        toast.error('Các sản phẩm trong đơn này hiện không còn kinh doanh', { id: loadingToast });
        return;
      }

      let addedCount = 0;
      for (const item of validItems) {
        const added = await addItem(item.productId, item.quantity, {
          openDrawer: false,
          silent: true,
        });
        if (added) addedCount++;
      }

      const skippedCount = orderDetail.items.length - addedCount;
      if (addedCount > 0) {
        toast.success(
          skippedCount > 0
            ? `Đã thêm ${addedCount} sản phẩm vào giỏ (${skippedCount} sản phẩm không khả dụng)`
            : 'Đã thêm các sản phẩm vào giỏ hàng',
          { id: loadingToast },
        );
        openCart();
      } else {
        toast.error('Không thể thêm sản phẩm nào vào giỏ hàng (có thể đã hết hàng)', {
          id: loadingToast,
        });
      }
    } catch (error: any) {
      console.error('Reorder error:', error);
      toast.error(error.message || 'Không thể thực hiện mua lại', { id: loadingToast });
    } finally {
      setIsReordering(false);
    }
  };

  return (
    <div className="bg-surface-container-lowest rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:shadow-md hover:shadow-black/5 transition-all group border border-transparent hover:border-outline-variant/10">
      <div className="flex items-center gap-4">
        <div className="w-11 h-11 rounded-xl bg-surface-container flex items-center justify-center group-hover:bg-primary/10 transition-colors">
          <span className="material-symbols-outlined text-primary text-2xl">
            {config.icon}
          </span>
        </div>
        <div>
          <h4 className="font-bold text-base text-on-surface">#{order.id}</h4>
          <div className="flex items-center gap-2 mt-0.5">
            <p className="text-xs text-outline font-medium">{order.orderDate}</p>
            <span className="text-outline/30">•</span>
            <div className={`px-2 py-0.5 rounded-md text-[10px] uppercase tracking-wider font-black ${paymentConfig.className}`}>
              {paymentConfig.label}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-1.5">
        <span className="text-base font-extrabold text-on-surface">
          {order.totalAmount.toLocaleString('vi-VN')} đ
        </span>
        <span className={`px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider ${config.className}`}>
          {config.label}
        </span>
      </div>
      <div className="flex items-center gap-2">
        {order.status === 'DELIVERED' ? (
          <>
            <Link
              href={`/profile/orders/${order.dbId}`}
              className="px-3.5 py-2 rounded-xl border border-outline-variant text-on-surface font-bold text-xs transition-all hover:bg-surface-container flex items-center justify-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm">visibility</span>
              Xem chi tiết
            </Link>
            <button 
              onClick={handleReorder}
              disabled={isReordering}
              className="px-3.5 py-2 rounded-xl bg-primary text-white font-bold text-xs transition-all hover:shadow-lg hover:shadow-primary/20 flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isReordering ? (
                <span className="material-symbols-outlined text-sm animate-spin">progress_activity</span>
              ) : (
                <span className="material-symbols-outlined text-sm">reorder</span>
              )}
              {isReordering ? 'Đang xử lý...' : 'Mua lại'}
            </button>
          </>
        ) : order.status === 'CANCELLED' || order.status === 'RETURNED' ? (
          <Link 
            href={`/profile/orders/${order.dbId}`}
            className="px-3.5 py-2 rounded-xl bg-surface-container text-outline font-bold text-xs transition-all hover:bg-surface-container-high flex items-center justify-center gap-1.5"
          >
            <span className="material-symbols-outlined text-sm">history</span>
            Xem lại
          </Link>
        ) : (
          <Link 
            href={`/profile/orders/${order.dbId}`}
            className={`px-3.5 py-2 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 ${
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
