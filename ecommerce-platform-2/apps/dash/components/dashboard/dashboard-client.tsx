"use client";

import {
  Users,
  ShoppingBag,
  BarChart2,
  TrendingUp,
  Clock,
  Loader2,
  type LucideIcon,
} from "lucide-react";
import { SalesChart } from "@/components/dashboard/sales-chart";
import { RecentOrders } from "@/components/dashboard/recent-orders";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";

interface DashboardStat {
  title: string;
  value: string;
  icon: string;
  trend: string;
  trendType: "up" | "down";
}

interface OverviewResponse {
  stats: DashboardStat[];
  salesChart: Array<{ name: string; sales: number }>;
  recentOrders: Array<{
    id: string;
    orderId?: number;
    product: string;
    itemsCount?: number;
    location: string;
    date: string;
    amount: string;
    status: string;
  }>;
}

const StatsCard = ({
  title,
  value,
  icon: Icon,
  trend,
  trendType,
  iconBg = "#F1F4F9",
  iconColor = "#4880FF",
}: {
  title: string;
  value: string;
  icon: LucideIcon;
  trend: string;
  trendType: "up" | "down";
  iconBg?: string;
  iconColor?: string;
}) => (
  <div className="bg-white p-6 rounded-2xl border border-[#E0E0E0] flex flex-col gap-4">
    <div className="flex items-start justify-between gap-4">
      <div className="flex-1 min-w-0">
        <p className="text-[16px] font-semibold text-[#202224] opacity-70 truncate">{title}</p>
        <h3 className="text-[24px] xl:text-[28px] font-bold text-[#202224] mt-1 truncate" title={value}>
          {value}
        </h3>
      </div>
      <div
        className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
        style={{ backgroundColor: iconBg }}
      >
        <Icon className="w-6 h-6" style={{ color: iconColor }} />
      </div>
    </div>
    <div className="flex items-center gap-2">
      <div className={`flex items-center gap-1 ${trendType === "up" ? "text-[#00B69B]" : "text-[#F93C65]"}`}>
        <TrendingUp className={`w-4 h-4 ${trendType === "down" ? "rotate-180" : ""}`} />
        <span className="text-[14px] font-bold">{trend}</span>
      </div>
      <span className="text-[14px] font-semibold text-[#202224] opacity-60">
        {trendType === "up" ? "Up from yesterday" : "Down from yesterday"}
      </span>
    </div>
  </div>
);

const iconMap: Record<string, LucideIcon> = {
  users: Users,
  "shopping-bag": ShoppingBag,
  "bar-chart": BarChart2,
  clock: Clock,
};

const iconColors = [
  { bg: "#E5E7EB", color: "#8280FF" },
  { bg: "#FFF3D6", color: "#FEC53D" },
  { bg: "#D9F3EE", color: "#4AD991" },
  { bg: "#FFD9D9", color: "#FF9066" },
];

export function DashboardClient() {
  const { data, isLoading, error } = useQuery<OverviewResponse>({
    queryKey: ["dashboard-overview"],
    queryFn: async () => {
      const response = await api.get("/dashboard/overview");
      return response.data;
    },
  });

  if (isLoading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-[#4880FF]" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="h-[60vh] flex items-center justify-center text-red-500 font-bold">
        Failed to load dashboard data. Please try again.
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      <div>
        <h1 className="text-[32px] font-bold text-[#202224]">Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {data.stats.map((stat, index) => (
          <StatsCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            icon={iconMap[stat.icon] || BarChart2}
            trend={stat.trend}
            trendType={stat.trendType}
            iconBg={iconColors[index % iconColors.length].bg}
            iconColor={iconColors[index % iconColors.length].color}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8">
        <SalesChart data={data.salesChart} />
        <RecentOrders orders={data.recentOrders} />
      </div>
    </div>
  );
}

