"use client";

import { useState, useEffect } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export function SalesChart({ data = [] }: { data: { name: string; sales: number }[] }) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <div className="bg-white p-8 rounded-2xl border border-[#E0E0E0] w-full">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-[24px] font-bold text-[#202224]">Sales Details</h2>
        <span className="bg-[#FCFDFD] border border-[#D5D5D5] rounded-lg px-4 py-2 text-[14px] font-semibold text-[#202224]">
          12 ngày gần nhất
        </span>
      </div>
      <div className="h-[350px] w-full min-w-0">
        {isMounted ? (
          <ResponsiveContainer width="100%" height={350} minWidth={0}>
            <AreaChart
              data={data}
              margin={{
                top: 10,
                right: 10,
                left: -20,
                bottom: 0,
              }}
            >
            <defs>
              <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4880FF" stopOpacity={0.1} />
                <stop offset="95%" stopColor="#4880FF" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="0" vertical={false} stroke="#E0E0E0" opacity={0.5} />
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#202224', opacity: 0.3, fontSize: 12, fontWeight: 500 }}
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#202224', opacity: 0.3, fontSize: 12, fontWeight: 500 }}
              tickFormatter={(value) => {
                if (value >= 1000000) return `${+(value / 1000000).toFixed(1)}M`;
                if (value >= 1000) return `${+(value / 1000).toFixed(1)}k`;
                return value;
              }}
              width={60}
            />
            <Tooltip 
              contentStyle={{ 
                borderRadius: '8px', 
                border: 'none', 
                boxShadow: '0px 10px 30px rgba(0, 0, 0, 0.1)',
                padding: '8px 12px',
                backgroundColor: '#4880FF',
                color: '#FFF'
              }}
              itemStyle={{ color: '#FFF', fontWeight: 'bold' }}
              labelStyle={{ color: '#FFF', opacity: 0.8, fontSize: '12px', marginBottom: '4px' }}
              formatter={(value: any) => [`${Number(value).toLocaleString('vi-VN')} VNĐ`, 'Doanh thu']}
            />
            <Area
              type="linear"
              dataKey="sales"
              stroke="#4880FF"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorSales)"
              dot={{ r: 4, fill: "#4880FF", strokeWidth: 2, stroke: "#FFF" }}
              activeDot={{ r: 6, strokeWidth: 0, fill: '#4880FF' }}
            />
          </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full w-full rounded-xl bg-[#F5F6FA] animate-pulse" />
        )}
      </div>
    </div>
  );
}

