'use client';

import React, { useState, useEffect } from 'react';
import ProfileSidebar from './ProfileSidebar';
import OrderItem, { OrderBrief } from './OrderItem';
import { useRouter } from 'next/navigation';
import { clientFetch } from '@/lib/client-fetch';
import { toast } from 'react-hot-toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { fetchOrderHistory } from '@/lib/api';
import Link from 'next/link';
import ChangePasswordModal from './ChangePasswordModal';

interface RawOrderSummary {
  id: number;
  orderCode: string;
  createdAt: string;
  totalAmount: number | string;
  orderStatus: OrderBrief['status'];
  paymentStatus: OrderBrief['paymentStatus'];
}

const OrdersListContainer: React.FC = () => {
  const router = useRouter();
  const { user: authUser, isLoading: authLoading, logout } = useAuth();
  const [userName, setUserName] = useState('');
  const [orders, setOrders] = useState<OrderBrief[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!authUser) {
      router.push('/login');
      return;
    }

    const fetchData = async () => {
      setIsLoading(true);
      try {
        setUserName(authUser.fullName);

        // Fetch Orders History (with pagination)
        const response = await fetchOrderHistory(currentPage, 10);
        const mappedOrders: OrderBrief[] = (response.data as RawOrderSummary[]).map((order) => ({
          id: order.orderCode,
          dbId: order.id,
          orderDate: new Date(order.createdAt).toLocaleDateString('vi-VN'),
          totalAmount: Number(order.totalAmount),
          status: order.orderStatus,
          paymentStatus: order.paymentStatus,
        }));
        setOrders(mappedOrders);
        setTotalPages(response.meta.totalPages);
        setTotalOrders(response.meta.total);
      } catch (error) {
        console.error('Fetch orders error:', error);
        toast.error('Không thể tải lịch sử đơn hàng');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [router, authLoading, authUser, currentPage]);

  const handleLogout = async () => {
    await logout();
    toast.success('Đã đăng xuất');
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[400px]">
        <span className="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span>
      </div>
    );
  }

  return (
    <div className="flex-1 max-w-7xl mx-auto px-4 lg:px-6 py-6 flex flex-col md:flex-row gap-6">
      <ProfileSidebar
        userName={userName}
        onLogout={handleLogout}
        onChangePassword={() => setIsChangePasswordModalOpen(true)}
        activeTab="orders"
      />

      <div className="flex-1 min-w-0 flex flex-col gap-5">
        <section className="flex flex-col gap-4">
          <div className="flex items-center gap-3 px-1">
            <Link href="/profile" className="p-1.5 rounded-full hover:bg-surface-container transition-colors">
              <span className="material-symbols-outlined text-outline text-xl">arrow_back</span>
            </Link>
            <h2 className="text-xl md:text-2xl font-extrabold text-on-surface tracking-tight">Tất cả đơn hàng</h2>
            <span className="px-2.5 py-0.5 bg-surface-container rounded-full text-xs font-bold text-outline">
              {totalOrders} đơn hàng
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {orders.length > 0 ? (
              <>
                {orders.map(order => (
                  <OrderItem key={order.id} order={order} />
                ))}

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="flex justify-center items-center gap-2 mt-8">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                      className="p-2 rounded-xl bg-surface-container hover:bg-surface-container-high disabled:opacity-30 transition-all"
                    >
                      <span className="material-symbols-outlined">chevron_left</span>
                    </button>

                    {[...Array(totalPages)].map((_, i) => (
                      <button
                        key={i + 1}
                        onClick={() => setCurrentPage(i + 1)}
                        className={`w-10 h-10 rounded-xl font-bold transition-all ${currentPage === i + 1
                            ? 'bg-primary text-white shadow-lg shadow-primary/20'
                            : 'bg-surface-container hover:bg-surface-container-high text-outline'
                          }`}
                      >
                        {i + 1}
                      </button>
                    ))}

                    <button
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                      className="p-2 rounded-xl bg-surface-container hover:bg-surface-container-high disabled:opacity-30 transition-all"
                    >
                      <span className="material-symbols-outlined">chevron_right</span>
                    </button>
                  </div>
                )}
              </>
            ) : (

              <div className="bg-surface-container-lowest rounded-2xl p-12 text-center border border-dashed border-outline-variant/30">
                <span className="material-symbols-outlined text-outline/30 text-5xl mb-4">shopping_cart_off</span>
                <p className="text-outline font-medium">Bạn chưa có đơn hàng nào.</p>
                <Link href="/products" className="inline-block mt-4 text-primary font-bold hover:underline">
                  Mua sắm ngay
                </Link>
              </div>
            )}
          </div>
        </section>
      </div>

      <ChangePasswordModal
        isOpen={isChangePasswordModalOpen}
        onClose={() => setIsChangePasswordModalOpen(false)}
      />
    </div>
  );
};

export default OrdersListContainer;
