"use client";

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  AppNotification, 
  getAppNotifications, 
  markAsRead, 
  markAllAsRead 
} from '@/lib/notifications-api';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';

export const NotificationCenter = () => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = async () => {
    try {
      setIsLoading(true);
      const res = await getAppNotifications(1, 10);
      setNotifications(res.items);
      setUnreadCount(res.meta.unreadCount);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // Poll every 1 minute
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAsRead = async (id: number) => {
    try {
      await markAsRead(id);
      setNotifications(prev => 
        prev.map(n => n.id === id ? { ...n, isRead: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-9 h-9 flex items-center justify-center bg-surface-container-low rounded-full hover:bg-surface-container-high transition-all active:scale-90 duration-200 relative group"
      >
        <span className="material-symbols-outlined text-[20px] text-on-surface-variant group-hover:text-primary transition-colors">notifications</span>
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-error text-on-error rounded-full text-[9px] font-bold flex items-center justify-center animate-bounce shadow-lg border-2 border-white dark:border-slate-900">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2.5 w-80 sm:w-96 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-surface-variant/20 overflow-hidden z-[60] animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="p-3.5 border-b border-surface-variant/10 flex justify-between items-center bg-surface-container-low/50">
            <h3 className="font-bold text-base">Thông báo</h3>
            {unreadCount > 0 && (
              <button 
                onClick={handleMarkAllAsRead}
                className="text-xs text-primary font-bold hover:underline"
              >
                Đánh dấu tất cả đã đọc
              </button>
            )}
          </div>

          <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
            {isLoading && notifications.length === 0 ? (
              <div className="p-8 text-center text-on-surface-variant animate-pulse">
                <span className="material-symbols-outlined text-4xl mb-2 block">sync</span>
                <p className="text-sm">Đang tải thông báo...</p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-8 text-center text-on-surface-variant">
                <span className="material-symbols-outlined text-4xl mb-2 opacity-20 block">notifications_off</span>
                <p className="text-sm font-medium">Bạn chưa có thông báo nào</p>
              </div>
            ) : (
              <div className="flex flex-col">
                {notifications.map((n) => (
                  <div 
                    key={n.id}
                    className={`p-3 border-b border-surface-variant/5 hover:bg-surface-container-low transition-colors relative cursor-pointer group ${!n.isRead ? 'bg-primary/5' : ''}`}
                    onClick={async () => {
                      if (!n.isRead) {
                        await handleMarkAsRead(n.id);
                      }
                      setIsOpen(false);
                      if (n.link) {
                        if (n.link.startsWith('/customers/')) {
                          const dashUrl =
                            process.env.NEXT_PUBLIC_DASH_URL ||
                            'http://localhost:3002';
                          window.location.href = `${dashUrl}${n.link}`;
                          return;
                        }
                        const targetLink = n.link.startsWith('/orders/')
                          ? `/profile${n.link}`
                          : n.link;
                        router.push(targetLink);
                      }
                    }}
                  >
                    <div className="flex gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                        n.type === 'SUCCESS' ? 'bg-green-100 text-green-600' :
                        n.type === 'WARNING' ? 'bg-amber-100 text-amber-600' :
                        n.type === 'ERROR' ? 'bg-red-100 text-red-600' :
                        'bg-blue-100 text-blue-600'
                      }`}>
                        <span className="material-symbols-outlined text-base">
                          {n.type === 'SUCCESS' ? 'check_circle' : 
                           n.type === 'WARNING' ? 'warning' : 
                           n.type === 'ERROR' ? 'error' : 
                           'info'}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-bold truncate ${!n.isRead ? 'text-on-surface' : 'text-on-surface-variant'}`}>
                          {n.title}
                        </p>
                        <p className="text-xs text-on-surface-variant line-clamp-2 mt-0.5 leading-relaxed">
                          {n.content}
                        </p>
                        <p className="text-[11px] text-on-surface-variant/60 mt-1 flex items-center gap-1">
                          <span className="material-symbols-outlined text-[12px]">schedule</span>
                          {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true, locale: vi })}
                        </p>
                      </div>
                      {!n.isRead && (
                        <div className="w-2 h-2 bg-primary rounded-full self-center"></div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-3 text-center border-t border-surface-variant/10 bg-surface-container-low/30">
            <Link 
              href="/profile/notifications" 
              className="text-sm font-bold text-primary hover:text-primary-container transition-colors"
              onClick={() => setIsOpen(false)}
            >
              Xem tất cả thông báo
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
