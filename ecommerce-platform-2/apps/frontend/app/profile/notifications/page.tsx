import React, { Suspense } from 'react';
import NotificationsContainer from '@/components/profile/NotificationsContainer';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Thông báo hệ thống | TechBite',
  description: 'Xem lại lịch sử các email thông báo đã gửi đến bạn tại TechBite.',
};

export default function NotificationsPage() {
  return (
    <main className="flex-grow bg-surface min-h-screen">
      <Suspense fallback={null}>
        <NotificationsContainer />
      </Suspense>
    </main>
  );
}
