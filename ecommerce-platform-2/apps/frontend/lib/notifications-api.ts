import { clientFetch } from './client-fetch';

export interface Notification {
  id: number;
  userId: number | null;
  type: 'ORDER_CONFIRM' | 'ORDER_STATUS_UPDATE' | 'PAYMENT_CONFIRM' | 'REGISTER_SUCCESS' | 'PASSWORD_CHANGED' | 'SECURITY_ALERT';
  recipient: string;
  subject: string;
  template: string;
  status: 'PENDING' | 'SENT' | 'FAILED';
  error: string | null;
  createdAt: string;
}

export interface AppNotification {
  id: number;
  userId: number;
  title: string;
  content: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationsResponse {
  items: Notification[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface AppNotificationsResponse {
  items: AppNotification[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    unreadCount: number;
  };
}

export const getNotifications = async (page: number = 1, limit: number = 10): Promise<NotificationsResponse> => {
  const response = await clientFetch(`${process.env.NEXT_PUBLIC_API_URL}/notifications?page=${page}&limit=${limit}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch notifications');
  }

  return response.json();
};

export const getAppNotifications = async (page: number = 1, limit: number = 20): Promise<AppNotificationsResponse> => {
  const response = await clientFetch(`${process.env.NEXT_PUBLIC_API_URL}/notifications/app?page=${page}&limit=${limit}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch app notifications');
  }

  return response.json();
};

export const markAsRead = async (id: number): Promise<void> => {
  const response = await clientFetch(`${process.env.NEXT_PUBLIC_API_URL}/notifications/app/${id}/read`, {
    method: 'PATCH',
  });

  if (!response.ok) {
    throw new Error('Failed to mark notification as read');
  }
};

export const markAllAsRead = async (): Promise<void> => {
  const response = await clientFetch(`${process.env.NEXT_PUBLIC_API_URL}/notifications/app/read-all`, {
    method: 'PATCH',
  });

  if (!response.ok) {
    throw new Error('Failed to mark all notifications as read');
  }
};
