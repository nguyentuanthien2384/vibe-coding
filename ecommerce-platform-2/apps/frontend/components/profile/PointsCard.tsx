'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchUserPoints } from '@/lib/api';

const PointsCard: React.FC = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['user-points'],
    queryFn: fetchUserPoints,
  });

  if (isLoading) {
    return (
      <div className="bg-surface-container-lowest rounded-3xl p-8 shadow-sm border border-outline-variant/10 flex items-center justify-center min-h-[200px]">
        <span className="material-symbols-outlined animate-spin text-3xl text-primary">progress_activity</span>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="bg-surface-container-lowest rounded-3xl p-8 shadow-sm border border-outline-variant/10 text-center text-outline text-sm">
        Không thể tải thông tin điểm thưởng lúc này.
      </div>
    );
  }

  const userPoints = data.currentPoints ?? 0;
  const balanceInCurrency = data.balanceInCurrency ?? userPoints * (data.exchangeRate ?? 1);
  const pointsHistory = data.history ?? [];

  return (
    <div className="bg-surface-container-lowest rounded-3xl p-8 shadow-sm border border-outline-variant/10 flex flex-col gap-8">
      {/* Total Points Display */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 bg-surface-container rounded-2xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center">
            <span className="material-symbols-outlined text-amber-500 text-2xl font-bold">stars</span>
          </div>
          <div>
            <p className="text-sm font-bold text-on-surface-variant uppercase tracking-wider mb-1">
              Số điểm hiện có
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-extrabold text-amber-500">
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
            {balanceInCurrency.toLocaleString('vi-VN')}đ
          </span>
        </div>
      </div>

      {/* Points History List */}
      <div className="flex flex-col gap-4">
        <h3 className="text-lg font-bold text-on-surface px-2">Lịch sử tích/trừ điểm</h3>

        {pointsHistory.length === 0 ? (
          <div className="bg-surface-container-low rounded-2xl p-8 text-center text-sm text-outline">
            Bạn chưa có giao dịch điểm thưởng nào.
          </div>
        ) : (
          <div className="divide-y divide-outline-variant/20 bg-surface-container-low rounded-2xl overflow-hidden">
            {pointsHistory.map((item) => {
              const isCredit =
                item.type === 'EARN' ||
                item.type === 'REFUND' ||
                (item.type === 'ADMIN_ADJ' && item.points > 0);
              const absPoints = Math.abs(item.points);
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-4 md:p-6 hover:bg-surface-container transition-colors duration-200"
                >
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-bold text-on-surface">
                      {item.description}
                    </span>
                    <span className="text-xs text-on-surface-variant font-medium">
                      {new Date(item.createdAt).toLocaleDateString('vi-VN')}
                    </span>
                  </div>
                  <div className="text-right font-extrabold text-base">
                    {isCredit ? (
                      <span className="text-green-600">+{absPoints.toLocaleString('vi-VN')}</span>
                    ) : (
                      <span className="text-red-600">-{absPoints.toLocaleString('vi-VN')}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default PointsCard;
