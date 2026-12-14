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
import { fetchOrderHistory } from '@/lib/api';
import PointsCard from './PointsCard';


interface User {
  fullName: string;
  email: string;
  phone: string;
}

const ProfileContainer: React.FC = () => {
  const router = useRouter();
  const { updateUser } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<OrderBrief[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);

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
        const mappedOrders: OrderBrief[] = response.data.map((order: any) => ({
          id: order.orderCode,
          dbId: order.id,
          orderDate: new Date(order.createdAt).toLocaleDateString('vi-VN'),

          totalAmount: Number(order.totalAmount),
          status: order.orderStatus,
          paymentStatus: order.paymentStatus
        }));
        setOrders(mappedOrders);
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
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      toast.success('Đã đăng xuất');
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
      router.push('/login');
    }
  };

  const handleEditProfile = () => {
    setIsEditModalOpen(true);
  };

  const handleUpdateSuccess = (updatedUser: any) => {
    setUser(updatedUser);
    updateUser(updatedUser); // Sync to Header via AuthContext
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
    <div className="flex-1 max-w-7xl mx-auto px-8 py-12 flex flex-col md:flex-row gap-8">
      <ProfileSidebar 
        userName={user.fullName} 
        onLogout={handleLogout} 
        onChangePassword={() => setIsChangePasswordModalOpen(true)}
        activeTab="info" 
      />

      <div className="w-full md:w-3/4 flex flex-col gap-8">
        <UserInfoCard
          fullName={user.fullName}
          email={user.email}
          phone={user.phone}
          onEdit={handleEditProfile}
        />

        <section className="flex flex-col gap-6">
          <div className="flex justify-between items-end px-2">
            <h2 className="text-2xl font-extrabold text-on-surface tracking-tight">Lịch sử đơn hàng gần đây</h2>
            <Link href="/profile/orders" className="text-secondary font-bold text-sm hover:underline">
              Xem tất cả
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {orders.length > 0 ? (
              orders.map(order => (
                <OrderItem key={order.id} order={order} />
              ))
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

        <PointsCard />

        <QuickStats
          orderCount={orders.length}
          points={orders.length * 100} // Simple point calculation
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
