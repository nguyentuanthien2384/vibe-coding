/**
 * API client hỗ trợ lấy thông tin tài khoản Admin và Đăng xuất
 */

import { adminFetch } from './admin-api';
import { AdminUser } from '../types/admin-user.types';

const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/+$/, '');

export interface MeApiResponse {
  statusCode: number;
  message: string;
  data: {
    id: number | string;
    fullName: string;
    email: string;
    phone?: string | null;
    avatarUrl: string | null;
    role: 'ADMIN' | 'STAFF' | 'CUSTOMER';
    roleGroupId?: number | null;
    roleGroupName?: string;
    permissions?: string[];
  };
}

export const authApi = {
  /**
   * GET /api/v1/auth/me
   * Lấy thông tin tài khoản người dùng đang đăng nhập
   */
  getMe: async (): Promise<AdminUser> => {
    const res = await adminFetch<MeApiResponse>('/auth/me');
    const userData = res.data;
    return {
      id: String(userData.id),
      fullName: userData.fullName || 'Admin User',
      email: userData.email,
      phone: userData.phone || null,
      avatarUrl: userData.avatarUrl,
      role: (userData.role === 'ADMIN' ? 'ADMIN' : 'STAFF') as 'ADMIN' | 'STAFF',
      roleGroupId: userData.roleGroupId,
      roleGroupName: userData.roleGroupName,
      permissions: userData.permissions || [],
    };
  },

  /**
   * POST /api/auth/logout
   * Đăng xuất qua BFF (gửi token lên backend & xóa toàn bộ cookie HttpOnly)
   */
  logout: async (): Promise<void> => {
    try {
      await fetch(`${BASE_PATH}/api/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch {
      // Bỏ qua lỗi mạng khi dọn phiên đăng nhập
    }
  },
};
