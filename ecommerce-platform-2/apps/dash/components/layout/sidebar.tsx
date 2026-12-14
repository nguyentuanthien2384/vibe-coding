"use client";

import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Settings,
  LogOut,
  ChevronRight,
  Store,
  BarChart3,
  Heart,
  MessageSquare,
  Layers,
  Shield,
  X,
  FileText,
} from "lucide-react";
import { SidebarItem } from "./sidebar-item";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import Link from "next/link";

interface SidebarProps {
  onClose?: () => void;
}

export const Sidebar = ({ onClose }: SidebarProps) => {
  const { checkPermission, isLoading } = useAuth();

  const { data: statsData } = useQuery({
    queryKey: ['orderStats'],
    queryFn: async () => {
      const res = await api.get('/orders/admin/stats');
      return res.data;
    },
    enabled: checkPermission('VIEW_ORDERS'),
    refetchInterval: 30000, // Refresh every 30s
  });

  if (isLoading) return null;

  return (
    <aside className="w-[240px] bg-white border-r border-[#E0E0E0] h-screen fixed left-0 top-0 z-50 flex flex-col">
      {/* Logo */}
      <div className="h-20 flex items-center justify-between px-6 gap-2">
        <div className="flex items-center gap-2">
          <Link href={"/"}>
            <span className="text-[20px] font-bold text-[#202224] tracking-tight">
              TechBite<span className="text-[#4880FF] ms-2">Admin</span>
            </span></Link>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden p-2 text-[#202224] hover:bg-[#F1F4F9] rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-4 space-y-8 overflow-y-auto">
        <div>
          <p className="px-4 text-[12px] font-bold text-[#202224] opacity-40 uppercase tracking-wider mb-4">
            Main Menu
          </p>
          <div className="space-y-1">
            <SidebarItem icon={LayoutDashboard} label="Dashboard" href="/" />

            {checkPermission('VIEW_PRODUCTS') && (
              <SidebarItem icon={Package} label="Products" href="/products" />
            )}

            {(checkPermission('MANAGE_CATEGORIES') || checkPermission('VIEW_CATEGORIES')) && (
              <SidebarItem icon={Layers} label="Categories" href="/categories" />
            )}

            {checkPermission('VIEW_ORDERS') && (
              <SidebarItem
                icon={ShoppingCart}
                label="Orders"
                href="/orders"
                badgeCount={statsData?.pendingOrders || 0}
              />
            )}

            {checkPermission('VIEW_POSTS') && (
              <SidebarItem icon={FileText} label="Blog" href="/blog" />
            )}

            {checkPermission('VIEW_CUSTOMERS') && (
              <SidebarItem icon={Users} label="Customers" href="/customers" />
            )}

            {checkPermission('VIEW_STAFF') && (
              <SidebarItem icon={Shield} label="Staff" href="/staff" />
            )}
          </div>
        </div>

        <div>
          <p className="px-4 text-[12px] font-bold text-[#202224] opacity-40 uppercase tracking-wider mb-4">
            General
          </p>
          <div className="space-y-1">
            {(checkPermission('MANAGE_SETTINGS') ||
              checkPermission('MANAGE_BANNERS') ||
              checkPermission('MANAGE_GENERAL_SETTINGS') ||
              checkPermission('MANAGE_NAVIGATION') ||
              checkPermission('MANAGE_SEO') ||
              checkPermission('MANAGE_SMTP') ||
              checkPermission('MANAGE_POINTS') ||
              checkPermission('MANAGE_PAYMENT_SETTINGS')) && (
                <SidebarItem icon={Settings} label="Settings" href="/settings" />
              )}
          </div>
        </div>
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-[#E0E0E0]">
        <button
          onClick={async () => {
            try {
              const api = (await import('@/lib/axios')).default;
              const { toast } = await import('sonner');
              await api.post("/auth/logout");
              toast.success("Đăng xuất thành công");
              const frontendUrl = process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:4000';
              window.location.href = `${frontendUrl}/login`;
            } catch (error) {
              const frontendUrl = process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:4000';
              window.location.href = `${frontendUrl}/login`;
            }
          }}
          className="flex items-center gap-3 px-4 py-3 w-full text-[#202224] hover:bg-[#F1F4F9] rounded-lg transition-colors group"
        >
          <LogOut className="w-5 h-5 group-hover:text-[#F93C65]" />
          <span className="font-medium text-[14px]">Logout</span>
        </button>
      </div>
    </aside>
  );
};
