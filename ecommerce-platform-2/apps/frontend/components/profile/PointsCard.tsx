'use client';

import React from 'react';

interface PointsHistoryItem {
  id: string;
  date: string;
  type: 'EARN' | 'SPEND';
  points: number;
  description: string;
}

const PointsCard: React.FC = () => {
  // Mock data as per DATA FETCHING rules
  const userPoints = 5000;
  const pointToCurrencyRate = 10;
  
  const pointsHistory: PointsHistoryItem[] = [
    { id: '1', date: '2026-04-25', type: 'EARN', points: 250, description: 'Tích điểm cho đơn hàng #TB-8821' },
    { id: '2', date: '2026-04-20', type: 'SPEND', points: 1000, description: 'Đổi điểm tại checkout cho đơn hàng #TB-7541' },
    { id: '3', date: '2026-04-15', type: 'EARN', points: 500, description: 'Tích điểm cho đơn hàng #TB-6912' },
    { id: '4', date: '2026-04-01', type: 'EARN', points: 5000, description: 'Thưởng đăng ký thành viên mới' },
  ];

  return (
    <div className="bg-surface-container-lowest rounded-3xl p-8 shadow-sm border border-outline-variant/10 flex flex-col gap-8">
      {/* Total Points Display */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 bg-surface-container rounded-2xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#ff8c42]/10 flex items-center justify-center">
            <span className="material-symbols-outlined text-[#ff8c42] text-2xl font-bold">stars</span>
          </div>
          <div>
            <p className="text-sm font-bold text-on-surface-variant uppercase tracking-wider mb-1">
              Số điểm hiện có
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-extrabold text-[#ff8c42]">
                {userPoints.toLocaleString('vi-VN')}
              </span>
              <span className="text-sm text-on-surface-variant font-bold">điểm</span>
            </div>
          </div>
        </div>
        <div className="text-left md:text-right">
          <p className="text-xs font-bold text-outline uppercase tracking-wider mb-1">
            Giá trị quy đổi
          </p>
          <span className="text-xl font-extrabold text-on-surface">
            {(userPoints * pointToCurrencyRate).toLocaleString('vi-VN')}đ
          </span>
        </div>
      </div>

      {/* Points History List */}
      <div className="flex flex-col gap-4">
        <h3 className="text-lg font-bold text-on-surface px-2">Lịch sử tích/trừ điểm</h3>
        
        <div className="divide-y divide-outline-variant/20 bg-surface-container-low rounded-2xl overflow-hidden">
          {pointsHistory.map((item) => (
            <div key={item.id} className="flex items-center justify-between p-4 md:p-6 hover:bg-surface-container transition-colors duration-200">
              <div className="flex flex-col gap-1">
                <span className="text-sm font-bold text-on-surface">
                  {item.description}
                </span>
                <span className="text-xs text-on-surface-variant font-medium">
                  {item.date}
                </span>
              </div>
              <div className="text-right font-extrabold text-base">
                {item.type === 'EARN' ? (
                  <span className="text-green-600">+{item.points.toLocaleString('vi-VN')}</span>
                ) : (
                  <span className="text-[#A63D40]">-{item.points.toLocaleString('vi-VN')}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PointsCard;
