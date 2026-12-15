"use client";

import { useState } from "react";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { Loader2, ShieldAlert } from "lucide-react";
import api from "@/lib/axios";
import { toast } from "sonner";

export const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { isLoading, isError, data: user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F6FA]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
          <p className="text-gray-500 font-medium">Đang kiểm tra quyền truy cập...</p>
        </div>
      </div>
    );
  }

  // Nếu lỗi hoặc không có user, hook useAuth sẽ xử lý chuyển hướng qua useEffect
  if (isError || !user) {
    return null;
  }

  if (user.role === "CUSTOMER") {
    const frontendUrl = process.env.NEXT_PUBLIC_FRONTEND_URL || "http://localhost:4000";
    const handleLogout = async () => {
      try {
        await api.post("/auth/logout");
      } catch {
        // Ignore API failure and redirect cleanly
      } finally {
        toast.success("Đã đăng xuất");
        window.location.href = `${frontendUrl}/login`;
      }
    };

    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F6FA] p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[#E0E0E0] p-8 text-center shadow-sm">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-[#FFF1F4] text-[#F93C65] flex items-center justify-center">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-[#202224] mb-2">
            403 - Không có quyền truy cập
          </h1>
          <p className="text-sm text-gray-500 mb-6">
            Tài khoản khách hàng không được phép truy cập trang quản trị. Vui lòng quay lại cửa hàng hoặc đăng nhập bằng tài khoản quản trị viên.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href={frontendUrl}
              className="px-5 py-2.5 rounded-xl bg-[#4880FF] text-white text-sm font-semibold hover:bg-[#3A6FE0] transition-colors"
            >
              Về trang cửa hàng
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="px-5 py-2.5 rounded-xl border border-[#D5D5D5] text-[#202224] text-sm font-semibold hover:bg-[#F1F4F9] transition-colors"
            >
              Đăng xuất
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F6FA] flex">
      {/* Sidebar - Desktop */}
      <div className="hidden lg:block no-print">
        <Sidebar />
      </div>

      {/* Sidebar - Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-[60] lg:hidden transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar - Mobile */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-[70] lg:hidden transition-transform duration-300 ease-in-out transform no-print",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <Sidebar onClose={() => setIsSidebarOpen(false)} />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:ml-[240px] w-full print-content">
        <div className="no-print">
          <Header onMenuClick={() => setIsSidebarOpen(true)} />
        </div>
        
        <main className="flex-1 p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
};
