"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface SidebarItemProps {
  icon: LucideIcon;
  label: string;
  href: string;
  badgeCount?: number;
}

export const SidebarItem = ({ icon: Icon, label, href, badgeCount }: SidebarItemProps) => {
  const pathname = usePathname();
  const isActive = pathname === href || (href !== "/" && pathname.startsWith(href));

  return (
    <Link
      href={href}
      className={cn(
        "flex items-center justify-between px-3 py-2 rounded-lg transition-all duration-200 group",
        isActive 
          ? "bg-[#4880FF] text-white shadow-md shadow-blue-200" 
          : "text-[#202224] hover:bg-[#F1F4F9]"
      )}
    >
      <div className="flex items-center gap-2.5">
        <Icon 
          className={cn(
            "w-4 h-4",
            isActive ? "text-white" : "text-[#202224] group-hover:text-[#4880FF]"
          )} 
        />
        <span className="font-medium text-[13px]">{label}</span>
      </div>
      {badgeCount !== undefined && badgeCount > 0 && (
        <span className={cn(
          "px-2 py-0.5 text-[10px] font-bold rounded-full",
          isActive ? "bg-white text-[#4880FF]" : "bg-[#F93C65] text-white"
        )}>
          {badgeCount}
        </span>
      )}
    </Link>
  );
};
