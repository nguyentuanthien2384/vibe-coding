import React from 'react';
import Link from 'next/link';

interface ProfileSidebarProps {
  activeTab?: 'info' | 'orders' | 'address' | 'notifications';
  userName: string;
  onLogout: () => void;
  onChangePassword?: () => void;
}

const ProfileSidebar: React.FC<ProfileSidebarProps> = ({ activeTab = 'info', userName, onLogout, onChangePassword }) => {
  const navItems = [
    { id: 'info', label: 'Thông tin cá nhân', icon: 'person', href: '/profile' },
    { id: 'orders', label: 'Lịch sử đơn hàng', icon: 'inventory_2', href: '/profile/orders' },
    { id: 'address', label: 'Địa chỉ nhận hàng', icon: 'location_on', href: '/profile/address' },
    { id: 'notifications', label: 'Thông báo', icon: 'notifications', href: '/profile/notifications' },
  ];

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  return (
    <aside className="w-64 flex-shrink-0 hidden md:block">
      <div className="bg-surface-container-lowest rounded-2xl shadow-lg shadow-black/5 p-4 h-fit sticky top-20 border border-outline-variant/10">
        <div className="flex items-center gap-3 mb-5 pb-4 border-b border-surface-container">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-bold text-sm">
            {getInitials(userName)}
          </div>
          <div>
            <h3 className="text-sm font-bold text-on-surface">{userName}</h3>
            <p className="text-xs text-outline font-medium tracking-wide">Premium Member</p>
          </div>
        </div>
        
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => (
            <Link 
              key={item.id}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 group ${
                activeTab === item.id 
                  ? 'text-primary bg-primary/10 shadow-sm shadow-primary/5' 
                  : 'text-outline hover:bg-surface-container hover:text-on-surface'
              }`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300 ${
                activeTab === item.id ? 'bg-primary text-white shadow-md shadow-primary/20' : 'bg-surface-container text-outline group-hover:bg-primary/10 group-hover:text-primary'
              }`}>
                <span className="material-symbols-outlined text-[18px]">
                  {item.icon}
                </span>
              </div>
              <span className="flex-1 whitespace-nowrap">{item.label}</span>
              {activeTab === item.id && (
                <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></div>
              )}
            </Link>
          ))}
          
          <div className="my-2.5 border-t border-surface-container"></div>

          <button 
            onClick={onChangePassword}
            className="flex items-center gap-3 px-3 py-2.5 text-sm text-outline hover:bg-surface-container hover:text-on-surface transition-all duration-300 rounded-xl group font-bold text-left w-full"
          >
            <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center group-hover:bg-primary/10 group-hover:text-primary transition-all duration-300">
              <span className="material-symbols-outlined text-[18px] group-hover:rotate-12 transition-transform">
                lock_reset
              </span>
            </div>
            <span className="flex-1 whitespace-nowrap">Đổi mật khẩu</span>
          </button>
          
          <button 
            onClick={onLogout}
            className="flex items-center gap-3 px-3 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition-all duration-300 rounded-xl group font-bold text-left w-full mt-1"
          >
            <div className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-900/10 flex items-center justify-center group-hover:bg-red-500 group-hover:text-white transition-all duration-300">
              <span className="material-symbols-outlined text-[18px] group-hover:-translate-x-1 transition-transform">
                logout
              </span>
            </div>
            <span className="flex-1 whitespace-nowrap">Đăng xuất</span>
          </button>
        </nav>
        
        <div className="mt-5 bg-secondary/5 rounded-xl p-3.5 border border-secondary/10">
          <p className="text-xs font-medium text-secondary mb-2">Sẵn sàng nâng cấp?</p>
          <button className="w-full bg-secondary text-white py-2 rounded-lg font-bold text-xs hover:bg-on-secondary-fixed-variant transition-colors">
            Upgrade Plan
          </button>
        </div>
      </div>
    </aside>
  );
};

export default ProfileSidebar;
