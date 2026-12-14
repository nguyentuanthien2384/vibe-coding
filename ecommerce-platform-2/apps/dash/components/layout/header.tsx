import { useState, useEffect } from "react";
import { Bell, ChevronDown, Globe, Menu, LogOut, User } from "lucide-react";
import Image from "next/image";
import { cn, getFullImageUrl } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import api from "@/lib/axios";
import { toast } from "sonner";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GlobalSearch } from "./global-search";
import { ProfileModal } from "@/components/auth/profile-modal";

interface HeaderProps {
  onMenuClick?: () => void;
}

export const Header = ({ onMenuClick }: HeaderProps) => {
  const { data: user } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const fetchNotifications = async () => {
      if (!user) return;
      try {
        const res = await api.get('/notifications/app?limit=10');
        setNotifications(res.data.items);
        setUnreadCount(res.data.meta.unreadCount);
      } catch (err) {
        console.error('Failed to fetch notifications', err);
      }
    };
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // Poll every 30s
    return () => clearInterval(interval);
  }, [user]);

  const markAsRead = async (id: number) => {
    try {
      await api.patch(`/notifications/app/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error(err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.patch(`/notifications/app/read-all`);
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      toast.success("Đăng xuất thành công");

      // Chuyển hướng về login của frontend
      const frontendUrl = process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3001';
      window.location.href = `${frontendUrl}/login`;
    } catch (error) {
      console.error("Logout error:", error);
      // Ngay cả khi lỗi API logout, ta cũng nên cho user về login
      const frontendUrl = process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3001';
      window.location.href = `${frontendUrl}/login`;
    }
  };

  const getInitials = (name: string) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  return (
    <header className="h-20 bg-white border-b border-[#E0E0E0] sticky top-0 z-40 px-4 md:px-8 flex items-center justify-between">
      <div className="flex items-center gap-4 flex-1">
        {onMenuClick && (
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 text-[#202224] hover:bg-[#F1F4F9] rounded-lg transition-colors"
          >
            <Menu className="w-6 h-6" />
          </button>
        )}

        {/* Global Search */}
        <GlobalSearch />
      </div>

      {/* Actions */}
      <div className="flex items-center gap-6">
        {/* Notifications */}
        <div className="relative">
          <button 
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className="relative p-2 text-[#202224] hover:bg-[#F1F4F9] rounded-full transition-colors"
          >
            <Bell className="w-6 h-6" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-[#F93C65] border-2 border-white rounded-full text-[8px] font-bold text-white flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {isNotifOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setIsNotifOpen(false)} />
              <div className="absolute right-0 mt-3 w-80 bg-white border border-[#E0E0E0] rounded-xl shadow-lg z-20 py-2 overflow-hidden flex flex-col max-h-[400px]">
                <div className="px-4 py-3 border-b border-[#F1F4F9] flex justify-between items-center bg-white sticky top-0">
                  <span className="font-bold text-[#202224]">Thông báo</span>
                  {unreadCount > 0 && (
                    <button onClick={markAllAsRead} className="text-[12px] text-[#4880FF] hover:underline">
                      Đánh dấu đã đọc
                    </button>
                  )}
                </div>
                <div className="overflow-y-auto flex-1">
                  {notifications.length === 0 ? (
                    <div className="p-4 text-center text-sm text-gray-500">Không có thông báo nào</div>
                  ) : (
                    notifications.map(n => (
                      <div 
                        key={n.id} 
                        className={cn("px-4 py-3 border-b border-[#F1F4F9] hover:bg-[#F9FAFB] cursor-pointer transition-colors", !n.isRead && "bg-[#F4F7FF]")}
                        onClick={() => {
                           if (!n.isRead) markAsRead(n.id);
                           if (n.link) {
                             // Định tuyến lại các link của người dùng sang link quản trị
                             let targetLink = n.link;
                             if (targetLink.startsWith('/profile/orders/')) {
                               targetLink = targetLink.replace('/profile/orders/', '/orders/');
                             } else if (targetLink.startsWith('/profile')) {
                               targetLink = '/'; // Fallback về trang chủ admin
                             }
                             
                             router.push(targetLink);
                             setIsNotifOpen(false);
                           }
                        }}
                      >
                        <div className="flex justify-between items-start mb-1">
                          <span className="text-[13px] font-bold text-[#202224]">{n.title}</span>
                          {!n.isRead && <span className="min-w-2 min-h-2 w-2 h-2 bg-[#4880FF] rounded-full mt-1"></span>}
                        </div>
                        <p className="text-[12px] text-[#202224] opacity-70 line-clamp-2">{n.content}</p>
                        <span className="text-[10px] text-gray-400 mt-1 block">
                          {new Date(n.createdAt).toLocaleString('vi-VN')}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Profile */}
        <div className="flex items-center gap-4 pl-6 border-l border-[#E0E0E0] relative">
          <div className="text-right hidden sm:block">
            <p className="text-[14px] font-bold text-[#202224] truncate max-w-[150px]">
              {user?.fullName || "Guest User"}
            </p>
            <p className="text-[12px] font-semibold text-[#202224] opacity-60">
              {user?.role || "User"}
            </p>
          </div>

          <div className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-2 group cursor-pointer"
            >
              <div className="w-11 h-11 rounded-full bg-[#F1F4F9] overflow-hidden">
                {user?.avatar ? (
                  <Image src={getFullImageUrl(user.avatar)} alt="Avatar" width={44} height={44} className="object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#4880FF] to-[#00B69B] flex items-center justify-center text-white font-bold">
                    {getInitials(user?.fullName || "GU")}
                  </div>
                )}
              </div>
              <div className="w-6 h-6 rounded-full border border-[#D5D5D5] flex items-center justify-center group-hover:bg-[#F1F4F9] transition-colors">
                <ChevronDown className={cn("w-4 h-4 text-[#202224] opacity-40 transition-transform", isProfileOpen && "rotate-180")} />
              </div>
            </button>

            {/* Dropdown Menu */}
            {isProfileOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setIsProfileOpen(false)}
                />
                <div className="absolute right-0 mt-3 w-56 bg-white border border-[#E0E0E0] rounded-xl shadow-lg z-20 py-2">
                  <div className="px-4 py-3 border-b border-[#F1F4F9] sm:hidden">
                    <p className="text-[14px] font-bold text-[#202224]">{user?.fullName}</p>
                    <p className="text-[12px] text-[#202224] opacity-60">{user?.role}</p>
                  </div>

                  <button 
                    onClick={() => {
                      setIsProfileModalOpen(true);
                      setIsProfileOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2 text-[14px] text-[#202224] hover:bg-[#F1F4F9] transition-colors"
                  >
                    <User className="w-4 h-4 opacity-60" />
                    Hồ sơ cá nhân
                  </button>

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2 text-[14px] text-[#F93C65] hover:bg-[#FFF1F4] transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Đăng xuất
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      
      <ProfileModal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} />
    </header>
  );
};
