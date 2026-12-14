const isProd = process.env.NODE_ENV === 'production';

if (isProd && (!process.env.JWT_ACCESS_SECRET || !process.env.JWT_REFRESH_SECRET)) {
  throw new Error(
    'JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be defined in production',
  );
}

export const JWT_CONFIG = {
  ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || 'access_secret_123',
  REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'refresh_secret_123',
  ACCESS_EXPIRES: '15m',
  REFRESH_EXPIRES: '7d',
  REFRESH_EXPIRES_SECONDS: 7 * 24 * 60 * 60, // 7 days in seconds
};

export const AUTH_MESSAGES = {
  REGISTER_SUCCESS: 'Đăng ký tài khoản thành công',
  LOGIN_SUCCESS: 'Đăng nhập thành công',
  LOGOUT_SUCCESS: 'Đăng xuất thành công',
  INVALID_TOKEN: 'Token không hợp lệ hoặc đã hết hạn',
  UNAUTHORIZED: 'Không có quyền truy cập',
};
