'use client';

import React from 'react';

interface TrackingStep {
  status: string;
  label: string;
  description: string;
  icon: string;
  isCompleted: boolean;
  isCurrent: boolean;
  date?: string;
}

export interface OrderStatusHistoryItem {
  id: number;
  status: string;
  description: string;
  createdAt: string;
}

interface OrderTrackingTimelineProps {
  currentStatus: string;
  updatedAt: string;
  statusHistory?: OrderStatusHistoryItem[];
  trackingNumber?: string | null;
}

const OrderTrackingTimeline: React.FC<OrderTrackingTimelineProps> = ({
  currentStatus,
  updatedAt,
  statusHistory,
  trackingNumber,
}) => {
  const steps: TrackingStep[] = [
    {
      status: 'PENDING',
      label: 'Đơn hàng đã đặt',
      description: 'Chúng tôi đã nhận được đơn hàng của bạn.',
      icon: 'receipt_long',
      isCompleted: true,
      isCurrent: currentStatus === 'PENDING',
    },
    {
      status: 'CONFIRMED',
      label: 'Đã xác nhận',
      description: 'Đơn hàng đã được kiểm tra và xác nhận.',
      icon: 'task_alt',
      isCompleted: ['CONFIRMED', 'PROCESSING', 'SHIPPING', 'DELIVERED'].includes(currentStatus),
      isCurrent: currentStatus === 'CONFIRMED',
    },
    {
      status: 'PROCESSING',
      label: 'Đang chuẩn bị hàng',
      description: 'Kho đang đóng gói và bàn giao đơn vị vận chuyển.',
      icon: 'inventory_2',
      isCompleted: ['PROCESSING', 'SHIPPING', 'DELIVERED'].includes(currentStatus),
      isCurrent: currentStatus === 'PROCESSING',
    },
    {
      status: 'SHIPPING',
      label: 'Đang giao hàng',
      description: 'Đơn hàng đang trên đường đến với bạn.',
      icon: 'local_shipping',
      isCompleted: ['SHIPPING', 'DELIVERED'].includes(currentStatus),
      isCurrent: currentStatus === 'SHIPPING',
    },
    {
      status: 'DELIVERED',
      label: 'Đã giao thành công',
      description: 'Bạn đã nhận được đơn hàng.',
      icon: 'package_2',
      isCompleted: currentStatus === 'DELIVERED',
      isCurrent: currentStatus === 'DELIVERED',
    },
  ];

  if (currentStatus === 'CANCELLED') {
    return (
      <div className="bg-red-50 dark:bg-red-900/10 rounded-2xl p-6 border border-red-100 dark:border-red-900/20 flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center text-red-600">
          <span className="material-symbols-outlined text-2xl">cancel</span>
        </div>
        <div>
          <h3 className="font-bold text-red-700 dark:text-red-400">Đơn hàng đã bị hủy</h3>
          <p className="text-sm text-red-600/80">Đơn hàng này đã được hủy vào lúc {new Date(updatedAt).toLocaleString('vi-VN')}.</p>
        </div>
      </div>
    );
  }

  if (currentStatus === 'RETURNED') {
    return (
      <div className="bg-gray-50 dark:bg-gray-900/10 rounded-2xl p-6 border border-gray-200 dark:border-gray-800 flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-gray-200 dark:bg-gray-800 flex items-center justify-center text-gray-700">
          <span className="material-symbols-outlined text-2xl">assignment_return</span>
        </div>
        <div>
          <h3 className="font-bold text-gray-800 dark:text-gray-200">Đơn hàng đã hoàn trả</h3>
          <p className="text-sm text-gray-600">Đơn hàng đã được cập nhật hoàn trả vào lúc {new Date(updatedAt).toLocaleString('vi-VN')}.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant/10">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h3 className="font-bold text-base md:text-lg flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-xl">analytics</span>
          Theo dõi hành trình
        </h3>
        {trackingNumber && (
          <span className="px-3 py-1 rounded-full bg-surface-container text-xs font-bold text-on-surface">
            Mã vận đơn: {trackingNumber}
          </span>
        )}
      </div>

      <div className="relative">
        {/* Progress Line */}
        <div className="absolute left-[17px] top-0 bottom-0 w-0.5 bg-surface-container-high hidden md:block"></div>

        <div className="flex flex-col gap-5">
          {steps.map((step, index) => (
            <div key={step.status} className="relative flex gap-4 items-start">
              {/* Step Icon */}
              <div 
                className={`z-10 w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-500 shadow-sm ${
                  step.isCurrent 
                    ? 'bg-primary text-white scale-105 shadow-md shadow-primary/30 ring-4 ring-primary/10' 
                    : step.isCompleted 
                      ? 'bg-primary-container text-primary' 
                      : 'bg-surface-container text-outline/30'
                }`}
              >
                <span className="material-symbols-outlined text-lg">
                  {step.isCurrent ? step.icon : (step.isCompleted ? 'check' : step.icon)}
                </span>
              </div>

              {/* Step Content */}
              <div className="flex-1 pt-0.5">
                <div className="flex justify-between items-start mb-0.5">
                  <h4 className={`font-bold text-sm leading-tight ${
                    step.isCurrent ? 'text-on-surface' : step.isCompleted ? 'text-on-surface/80' : 'text-outline/50'
                  }`}>
                    {step.label}
                  </h4>
                  {step.isCurrent && (
                    <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest rounded-full animate-pulse">
                      Hiện tại
                    </span>
                  )}
                  {step.isCompleted && !step.isCurrent && (
                    <span className="text-[10px] font-bold text-primary/60 uppercase tracking-widest">
                      Hoàn tất
                    </span>
                  )}
                </div>
                <p className={`text-sm ${
                  step.isCurrent ? 'text-on-surface/70' : 'text-outline/40'
                }`}>
                  {step.description}
                </p>
                {step.isCurrent && (
                  <p className="text-[11px] font-medium text-outline/60 mt-2 flex items-center gap-1">
                    <span className="material-symbols-outlined text-xs">schedule</span>
                    Cập nhật lúc: {new Date(updatedAt).toLocaleString('vi-VN')}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {statusHistory && statusHistory.length > 0 && (
        <div className="mt-8 pt-6 border-t border-surface-container">
          <p className="text-xs font-bold uppercase tracking-wider text-outline mb-3">Lịch sử cập nhật</p>
          <div className="space-y-2">
            {statusHistory.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-4 text-xs">
                <span className="text-on-surface font-medium">{item.description || item.status}</span>
                <span className="text-outline whitespace-nowrap">
                  {new Date(item.createdAt).toLocaleString('vi-VN')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderTrackingTimeline;
