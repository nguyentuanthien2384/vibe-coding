"use client";

import { cn } from "@/lib/utils";
import { 
  Settings, 
  Image as ImageIcon, 
  Menu as MenuIcon, 
  Globe, 
  Mail,
  Stars,
  CreditCard
} from "lucide-react";

import { useAuth } from "@/hooks/use-auth";

export type SettingsTab = "general" | "banners" | "navigation" | "seo" | "smtp" | "points" | "payment";

interface SettingsTabsProps {
  activeTab: SettingsTab;
  onChange: (tab: SettingsTab) => void;
}

export const SettingsTabs = ({ activeTab, onChange }: SettingsTabsProps) => {
  const { checkPermission } = useAuth();

  const allTabs = [
    { id: "general" as const, label: "Cấu hình chung", icon: Settings, permission: 'MANAGE_GENERAL_SETTINGS' },
    { id: "banners" as const, label: "Quản lý Banners", icon: ImageIcon, permission: 'MANAGE_BANNERS' },
    { id: "navigation" as const, label: "Menu Navigation", icon: MenuIcon, permission: 'MANAGE_NAVIGATION' },
    { id: "seo" as const, label: "Thông tin & SEO", icon: Globe, permission: 'MANAGE_SEO' },
    { id: "smtp" as const, label: "Cấu hình Email", icon: Mail, permission: 'MANAGE_SMTP' },
    { id: "points" as const, label: "Cấu hình điểm", icon: Stars, permission: 'MANAGE_POINTS' },
    { id: "payment" as const, label: "Cấu hình thanh toán", icon: CreditCard, permission: 'MANAGE_PAYMENT_SETTINGS' },
  ];

  const tabs = allTabs.filter(
    (tab) => checkPermission(tab.permission) || checkPermission('MANAGE_SETTINGS'),
  );

  return (
    <div className="flex items-center gap-1.5 p-1 bg-[#F1F4F9] rounded-xl mb-4 w-fit overflow-x-auto max-w-full">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={cn(
              "flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs md:text-sm font-bold transition-all whitespace-nowrap",
              isActive 
                ? "bg-white text-[#4880FF] shadow-sm" 
                : "text-[#202224] opacity-60 hover:opacity-100 hover:bg-white/50"
            )}
          >
            <Icon className={cn("w-4 h-4", isActive ? "text-[#4880FF]" : "text-[#202224]")} />
            {tab.label}
          </button>
        );
      })}
    </div>
  );
};
