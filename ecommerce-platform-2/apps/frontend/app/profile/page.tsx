import React from 'react';
import ProfileContainer from '@/components/profile/ProfileContainer';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Hồ sơ cá nhân | TechBite',
  description: 'Quản lý thông tin cá nhân và lịch sử đơn hàng của bạn tại TechBite.',
};

export default function ProfilePage() {
  return (
    <main className="flex-grow bg-surface min-h-screen">
      <ProfileContainer />
    </main>
  );
}
