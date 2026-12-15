'use client';

import React, { useState, useEffect } from 'react';
import ProfileSidebar from './ProfileSidebar';
import UserInfoCard from './UserInfoCard';
import OrderItem, { OrderBrief } from './OrderItem';
import QuickStats from './QuickStats';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { clientFetch } from '@/lib/client-fetch';
import EditProfileModal from './EditProfileModal';
import ChangePasswordModal from './ChangePasswordModal';
import { toast } from 'react-hot-toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { fetchOrderHistory, fetchUserPoints } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import PointsCard from './PointsCard';

interface User {
  fullName: string;
  email: string;
  phone: string;
}

interface RawOrderSummary {
  id: number;
  orderCode: string;
  createdAt: string;
  totalAmount: number | string;
  orderStatus: OrderBrief['status'];
  paymentStatus: OrderBrief['paymentStatus'];
}

const ProfileContainer: React.FC = () => {
  const router = useRouter();
  const { updateUser, logout } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<OrderBrief[]>([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);

  const { data: pointsInfo } = useQuery({
    queryKey: ['user-points'],
    queryFn: fetchUserPoints,
    enabled: !!user,
  });

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        // Fetch User Profile
        const profileRes = await clientFetch('/api/auth/me');
        const profileResult = await profileRes.json();

        if (profileRes.ok && profileResult.status === 'success') {
          setUser(profileResult.data);
        } else {
          router.push('/login');
          return;
        }

        // Fetch Orders History (Limit to 5 for summary)
        const response = await fetchOrderHistory(1, 5);
        const mappedOrders: OrderBrief[] = (response.data as RawOrderSummary[]).map((order) => ({
          id: order.orderCode,
          dbId: order.id,
          orderDate: new Date(order.createdAt).toLocaleDateString('vi-VN'),
          totalAmount: Number(order.totalAmount),
          status: order.orderStatus,
          paymentStatus: order.paymentStatus,
        }));
        setOrders(mappedOrders);
        setTotalOrders(response.meta?.total ?? mappedOrders.length);
      } catch (error) {
        console.error('Fetch profile data error:', error);
        router.push('/login');
      } finally {
        setIsLoading(false);
      }


    };

    fetchProfileData();
  }, [router]);


  const handleLogout = async () => {
    await logout();
    toast.success('Đã đăng xuất');
  };

  const handleEditProfile = () => {
    setIsEditModalOpen(true);
  };

  const handleUpdateSuccess = (updatedUser: User & { id?: number; role?: string }) => {
    setUser(updatedUser);
    updateUser({
      id: updatedUser.id ?? 0,
      email: updatedUser.email,
      fullName: updatedUser.fullName,
      role: updatedUser.role ?? 'CUSTOMER',
      phone: updatedUser.phone || '',
    }); // Sync to Header via AuthContext
    setIsEditModalOpen(false);
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[400px]">
        <span className="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="flex-1 max-w-7xl mx-auto px-4 lg:px-6 py-6 flex flex-col md:flex-row gap-6">
      <ProfileSidebar 
        userName={user.fullName} 
        onLogout={handleLogout} 
        onChangePassword={() => setIsChangePasswordModalOpen(true)}
        activeTab="info" 
      />

      <div className="flex-1 min-w-0 flex flex-col gap-5">
        <UserInfoCard
          fullName={user.fullName}
          email={user.email}
          phone={user.phone}
          onEdit={handleEditProfile}
        />

        <section className="flex flex-col gap-4">
          <div className="flex justify-between items-end px-1">
            <h2 className="text-lg md:text-xl font-extrabold text-on-surface tracking-tight">Lịch sử đơn hàng gần đây</h2>
            <Link href="/profile/orders" className="text-secondary font-bold text-xs md:text-sm hover:underline">
              Xem tất cả
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {orders.length > 0 ? (
              orders.map(order => (
                <OrderItem key={order.id} order={order} />
              ))
            ) : (
              <div className="bg-surface-container-lowest rounded-2xl p-8 text-center border border-dashed border-outline-variant/30">
                <span className="material-symbols-outlined text-outline/30 text-4xl mb-3">shopping_cart_off</span>
                <p className="text-sm text-outline font-medium">Bạn chưa có đơn hàng nào.</p>
                <Link href="/products" className="inline-block mt-3 text-sm text-primary font-bold hover:underline">
                  Mua sắm ngay
                </Link>
              </div>
            )}
          </div>

        </section>

        <PointsCard />

        <QuickStats
          orderCount={totalOrders}
          points={pointsInfo?.currentPoints ?? 0}
          vouchers={2}
        />

      </div>

      {user && (
        <EditProfileModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          user={user}
          onSuccess={handleUpdateSuccess}
        />
      )}

      <ChangePasswordModal
        isOpen={isChangePasswordModalOpen}
        onClose={() => setIsChangePasswordModalOpen(false)}
      />
    </div>
  );
};

export default ProfileContainer;
