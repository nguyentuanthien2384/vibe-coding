'use client';

import React, { useState, useEffect, useCallback } from 'react';
import ProfileSidebar from './ProfileSidebar';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { fetchNotifications } from '@/lib/api';
import {
  AppNotification,
  Notification,
  getAppNotifications,
  markAsRead,
  markAllAsRead,
} from '@/lib/notifications-api';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import {
  Bell,
  Mail,
  CheckCircle,
  XCircle,
  Clock,
  ShieldAlert,
  Package,
  UserPlus,
  Key,
  CheckCheck,
} from 'lucide-react';
import ChangePasswordModal from './ChangePasswordModal';

type NotificationTab = 'app' | 'email';

interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  unreadCount?: number;
}

const NotificationsContainer: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading: authLoading, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<NotificationTab>('app');
  const [appNotifications, setAppNotifications] = useState<AppNotification[]>([]);
  const [emailNotifications, setEmailNotifications] = useState<Notification[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);

  const currentPage = Number(searchParams.get('page')) || 1;

  const loadNotifications = useCallback(async () => {
    if (!user) return;
    try {
      setIsLoading(true);
      if (activeTab === 'app') {
        const res = await getAppNotifications(currentPage, 10);
        setAppNotifications(res.items);
        setMeta(res.meta);
      } else {
        const res = await fetchNotifications(currentPage, 10);
        setEmailNotifications(res.items);
        setMeta(res.meta);
      }
    } catch (error) {
      console.error('Fetch notification data error:', error);
      toast.error('Không thể tải danh sách thông báo');
    } finally {
      setIsLoading(false);
    }
  }, [user, activeTab, currentPage]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/login');
      return;
    }
    loadNotifications();
  }, [authLoading, user, router, loadNotifications]);

  const handleLogout = async () => {
    await logout();
    toast.success('Đã đăng xuất');
  };

  const handleMarkRead = async (item: AppNotification) => {
    if (!item.isRead) {
      try {
        await markAsRead(item.id);
        setAppNotifications((prev) =>
          prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n)),
        );
      } catch (err) {
        console.error('Failed to mark read:', err);
      }
    }
    if (item.link) {
      router.push(item.link);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllAsRead();
      setAppNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      toast.success('Đã đánh dấu tất cả là đã đọc');
    } catch {
      toast.error('Không thể cập nhật trạng thái thông báo');
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'ORDER_CONFIRM':
      case 'ORDER_STATUS_UPDATE':
      case 'PAYMENT_CONFIRM':
        return <Package className="w-5 h-5 text-blue-500" />;
      case 'REGISTER_SUCCESS':
        return <UserPlus className="w-5 h-5 text-green-500" />;
      case 'PASSWORD_CHANGED':
        return <Key className="w-5 h-5 text-orange-500" />;
      case 'SECURITY_ALERT':
        return <ShieldAlert className="w-5 h-5 text-red-500" />;
      default:
        return <Mail className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'SENT':
        return (
          <span className="flex items-center gap-1 text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
            <CheckCircle className="w-3 h-3" /> Đã gửi
          </span>
        );
      case 'FAILED':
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

  if (authLoading || (!user && isLoading)) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[400px]">
        <span className="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span>
      </div>
    );
  }

  if (!user) return null;

  const hasUnreadApp = appNotifications.some((n) => !n.isRead);

  return (
    <div className="flex-1 max-w-7xl mx-auto px-4 lg:px-6 py-6 flex flex-col md:flex-row gap-6">
      <ProfileSidebar
        userName={user.fullName}
        onLogout={handleLogout}
        onChangePassword={() => setIsChangePasswordModalOpen(true)}
        activeTab="notifications"
      />

      <div className="flex-1 min-w-0 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex flex-col gap-0.5">
            <h1 className="text-xl md:text-2xl font-extrabold text-on-surface tracking-tight flex items-center gap-2.5">
              <Bell className="w-6 h-6 text-primary" /> Thông báo hệ thống
            </h1>
            <p className="text-xs md:text-sm text-outline font-medium">
              Theo dõi thông báo đơn hàng trong ứng dụng và lịch sử email đã gửi.
            </p>
          </div>
          {activeTab === 'app' && hasUnreadApp && (
            <button
              onClick={handleMarkAllRead}
              className="px-3.5 py-2 rounded-xl bg-primary/10 text-primary font-bold text-xs hover:bg-primary/20 transition-colors flex items-center gap-1.5"
            >
              <CheckCheck className="w-4 h-4" /> Đánh dấu tất cả đã đọc
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 px-1">
          <button
            onClick={() => {
              setActiveTab('app');
              router.push('/profile/notifications');
            }}
            className={`px-4 py-2 rounded-xl font-bold text-xs md:text-sm transition-all ${
              activeTab === 'app'
                ? 'bg-primary text-white shadow-md shadow-primary/20'
                : 'bg-surface-container text-outline hover:text-on-surface'
            }`}
          >
            Thông báo trong ứng dụng
          </button>
          <button
            onClick={() => {
              setActiveTab('email');
              router.push('/profile/notifications');
            }}
            className={`px-4 py-2 rounded-xl font-bold text-xs md:text-sm transition-all ${
              activeTab === 'email'
                ? 'bg-primary text-white shadow-md shadow-primary/20'
                : 'bg-surface-container text-outline hover:text-on-surface'
            }`}
          >
            Lịch sử Email
          </button>
        </div>

        <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/10 shadow-lg shadow-black/5 overflow-hidden">
          {isLoading ? (
            <div className="p-10 text-center">
              <span className="material-symbols-outlined animate-spin text-3xl text-primary">progress_activity</span>
            </div>
          ) : activeTab === 'app' ? (
            appNotifications.length === 0 ? (
              <div className="p-10 text-center">
                <div className="w-14 h-14 bg-surface-container rounded-full flex items-center justify-center mx-auto mb-4">
                  <Bell className="w-7 h-7 text-outline/30" />
                </div>
                <p className="text-on-surface text-base font-bold">Bạn chưa có thông báo nào</p>
                <p className="text-outline text-xs mt-1">Các cập nhật đơn hàng và ưu đãi sẽ xuất hiện tại đây.</p>
              </div>
            ) : (
              <div className="divide-y divide-outline-variant/10">
                {appNotifications.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleMarkRead(item)}
                    className={`w-full text-left p-4 hover:bg-surface-container/30 transition-all duration-300 flex items-start gap-3 ${
                      !item.isRead ? 'bg-primary/5' : ''
                    }`}
                  >
                    <div className="p-2.5 bg-surface-container-lowest border border-outline-variant/10 rounded-xl shadow-sm">
                      <Bell className={`w-4 h-4 ${!item.isRead ? 'text-primary' : 'text-outline'}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-3 mb-0.5">
                        <h3 className={`font-bold text-on-surface truncate text-sm ${!item.isRead ? 'text-primary' : ''}`}>
                          {item.title}
                        </h3>
                        {!item.isRead && (
                          <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-outline font-medium">{item.content}</p>
                      <span className="inline-flex items-center gap-1.5 mt-1.5 text-xs text-outline font-bold">
                        <Clock className="w-3.5 h-3.5" />
                        {format(new Date(item.createdAt), 'HH:mm, dd/MM/yyyy', { locale: vi })}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )
          ) : emailNotifications.length === 0 ? (
            <div className="p-10 text-center">
              <div className="w-14 h-14 bg-surface-container rounded-full flex items-center justify-center mx-auto mb-4">
                <Mail className="w-7 h-7 text-outline/30" />
              </div>
              <p className="text-on-surface text-base font-bold">Chưa có email thông báo nào</p>
              <p className="text-outline text-xs mt-1">Các email về đơn hàng và bảo mật sẽ xuất hiện tại đây.</p>
            </div>
          ) : (
            <div className="divide-y divide-outline-variant/10">
              {emailNotifications.map((item) => (
                <div key={item.id} className="p-4 hover:bg-surface-container/30 transition-all duration-300 group">
                  <div className="flex items-start gap-4">
                    <div className="p-2.5 bg-surface-container-lowest border border-outline-variant/10 rounded-xl shadow-sm group-hover:scale-105 transition-transform duration-300">
                      {getIcon(item.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-3 mb-1">
                        <h3 className="font-bold text-on-surface truncate text-base">
                          {item.subject}
                        </h3>
                        {getStatusBadge(item.status)}
                      </div>
                      <p className="text-xs sm:text-sm text-outline font-medium flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5" /> Gửi đến: {item.recipient}
                      </p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-outline font-bold flex-wrap">
                        <span className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-container rounded-lg">
                          <Clock className="w-3.5 h-3.5" />
                          {format(new Date(item.createdAt), 'HH:mm, dd/MM/yyyy', { locale: vi })}
                        </span>
                        {item.status === 'FAILED' && (
                          <span className="text-red-500 flex items-center gap-1.5 px-3 py-1.5 bg-red-50 dark:bg-red-900/10 rounded-lg">
                            <ShieldAlert className="w-3.5 h-3.5" /> Gửi email thất bại — vui lòng thử lại sau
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
          <div className="flex justify-center gap-2 pt-4">
            {Array.from({ length: meta.totalPages }).map((_, i) => (
              <button
                key={i}
                onClick={() => router.push(`?page=${i + 1}`)}
                className={`w-9 h-9 text-sm flex items-center justify-center rounded-xl font-bold transition-all duration-300 ${
                  currentPage === i + 1
                    ? 'bg-primary text-white shadow-lg shadow-primary/30'
                    : 'bg-surface-container-lowest text-outline hover:bg-surface-container border border-outline-variant/10 hover:text-on-surface'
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
