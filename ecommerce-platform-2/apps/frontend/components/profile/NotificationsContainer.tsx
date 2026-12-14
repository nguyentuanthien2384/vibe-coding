'use client';

import React, { useState, useEffect } from 'react';
import ProfileSidebar from './ProfileSidebar';
import { useRouter, useSearchParams } from 'next/navigation';
import { clientFetch } from '@/lib/client-fetch';
import { toast } from 'react-hot-toast';
import { fetchNotifications } from '@/lib/api';
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { Bell, Mail, CheckCircle, XCircle, Clock, ShieldAlert, Package, UserPlus, Key } from "lucide-react";
import ChangePasswordModal from './ChangePasswordModal';

const NotificationsContainer: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [user, setUser] = useState<any>(null);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [meta, setMeta] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);

  const currentPage = Number(searchParams.get('page')) || 1;

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        // Fetch User Profile
        const profileRes = await clientFetch('/api/auth/me');
        const profileResult = await profileRes.json();

        if (profileRes.ok && profileResult.status === 'success') {
          setUser(profileResult.data);
        } else {
          router.push('/login');
          return;
        }

        // Fetch Notifications
        const response = await fetchNotifications(currentPage, 10);
        setNotifications(response.items);
        setMeta(response.meta);
      } catch (error) {
        console.error('Fetch notification data error:', error);
        toast.error('Không thể tải danh sách thông báo');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [router, currentPage]);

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

  const getIcon = (type: string) => {
    switch (type) {
      case "ORDER_CONFIRM": return <Package className="w-5 h-5 text-blue-500" />;
      case "REGISTER_SUCCESS": return <UserPlus className="w-5 h-5 text-green-500" />;
      case "PASSWORD_CHANGED": return <Key className="w-5 h-5 text-orange-500" />;
      case "SECURITY_ALERT": return <ShieldAlert className="w-5 h-5 text-red-500" />;
      default: return <Mail className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "SENT":
        return (
          <span className="flex items-center gap-1 text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
            <CheckCircle className="w-3 h-3" /> Đã gửi
          </span>
        );
      case "FAILED":
        return (
          <span className="flex items-center gap-1 text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded-full">
            <XCircle className="w-3 h-3" /> Thất bại
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1 text-xs font-medium text-gray-600 bg-gray-50 px-2 py-1 rounded-full">
            <Clock className="w-3 h-3" /> Chờ gửi
          </span>
        );
    }
  };

  if (isLoading && !user) {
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
        activeTab="notifications"
      />

      <div className="w-full md:w-3/4 flex flex-col gap-6">
        <div className="flex flex-col gap-1 px-2">
          <h1 className="text-3xl font-extrabold text-on-surface tracking-tight flex items-center gap-3">
            <Bell className="w-8 h-8 text-primary" /> Thông báo hệ thống
          </h1>
          <p className="text-outline font-medium">Xem lại lịch sử các email thông báo đã gửi đến bạn.</p>
        </div>

        <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/10 shadow-xl shadow-black/5 overflow-hidden">
          {isLoading ? (
            <div className="p-12 text-center">
              <span className="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span>
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-16 text-center">
              <div className="w-20 h-20 bg-surface-container rounded-full flex items-center justify-center mx-auto mb-6">
                <Mail className="w-10 h-10 text-outline/30" />
              </div>
              <p className="text-on-surface text-lg font-bold">Bạn chưa có thông báo nào</p>
              <p className="text-outline text-sm mt-1">Các thông báo về đơn hàng và bảo mật sẽ xuất hiện tại đây.</p>
            </div>
          ) : (
            <div className="divide-y divide-outline-variant/10">
              {notifications.map((item) => (
                <div key={item.id} className="p-6 hover:bg-surface-container/30 transition-all duration-300 group">
                  <div className="flex items-start gap-5">
                    <div className="p-3.5 bg-surface-container-lowest border border-outline-variant/10 rounded-2xl shadow-sm group-hover:scale-110 transition-transform duration-300 group-hover:shadow-lg">
                      {getIcon(item.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-3 mb-1.5">
                        <h3 className="font-bold text-on-surface truncate text-lg">
                          {item.subject}
                        </h3>
                        {getStatusBadge(item.status)}
                      </div>
                      <p className="text-sm text-outline font-medium flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5" /> Gửi đến: {item.recipient}
                      </p>
                      <div className="flex items-center gap-4 mt-3 text-xs text-outline font-bold">
                        <span className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-container rounded-lg">
                          <Clock className="w-3.5 h-3.5" />
                          {format(new Date(item.createdAt), "HH:mm, dd/MM/yyyy", { locale: vi })}
                        </span>
                        {item.error && (
                          <span className="text-red-500 flex items-center gap-1.5 px-3 py-1.5 bg-red-50 dark:bg-red-900/10 rounded-lg">
                            <ShieldAlert className="w-3.5 h-3.5" /> Lỗi: {item.error}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {meta && meta.totalPages > 1 && (
          <div className="flex justify-center gap-3 pt-6">
            {Array.from({ length: meta.totalPages }).map((_, i) => (
              <button
                key={i}
                onClick={() => router.push(`?page=${i + 1}`)}
                className={`w-12 h-12 flex items-center justify-center rounded-2xl font-bold transition-all duration-300 ${currentPage === i + 1
                  ? "bg-primary text-white shadow-xl shadow-primary/30 scale-110"
                  : "bg-surface-container-lowest text-outline hover:bg-surface-container border border-outline-variant/10 hover:text-on-surface"
                  }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>

      <ChangePasswordModal
        isOpen={isChangePasswordModalOpen}
        onClose={() => setIsChangePasswordModalOpen(false)}
      />
    </div>
  );
};

export default NotificationsContainer;
