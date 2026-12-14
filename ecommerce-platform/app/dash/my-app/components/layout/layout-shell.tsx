'use client';

import { useEffect, useState } from 'react';
import { useSidebarStore } from '../../store/sidebar.store';
import { useAdminAuthInit } from '../../hooks/use-admin-auth-init';
import AdminSidebar from './admin-sidebar';
import AdminHeader from './admin-header';
import AdminMainContent from './admin-main-content';
import RouteProgressBar from '../ui/route-progress-bar';

interface LayoutShellProps {
  children: React.ReactNode;
}

const LayoutShell = ({ children }: LayoutShellProps) => {
  const isCollapsed = useSidebarStore((s) => s.isCollapsed);
  const [enableMotion, setEnableMotion] = useState(false);

  // Tự động khởi tạo phiên & tải thông tin người dùng từ Backend /api/v1/auth/me
  useAdminAuthInit();

  useEffect(() => {
    const id = requestAnimationFrame(() => setEnableMotion(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div className="flex h-screen overflow-hidden bg-[#F5F6FA]">
      <RouteProgressBar />
      <AdminSidebar enableMotion={enableMotion} />

      {/* Main area — enable transition only after first paint to prevent F5 layout jump */}
      <div
        className={`flex flex-col flex-1 min-w-0 ${
          enableMotion ? 'transition-[margin-left] duration-200 ease-out' : ''
        } ${isCollapsed ? 'lg:ml-16' : 'lg:ml-64'}`}
      >
        <AdminHeader />
        <AdminMainContent>{children}</AdminMainContent>
      </div>
    </div>
  );
};

export default LayoutShell;
