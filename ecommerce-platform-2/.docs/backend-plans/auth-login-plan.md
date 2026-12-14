# BACKEND PLAN: Authentication - Login & Session Management

Bản quy hoạch hệ thống cho module Xác thực, tập trung vào chức năng Đăng nhập, Duy trì phiên (Refresh Token) và Đăng xuất.

## 1. Thiết kế Dữ liệu (Database & Cache Schema)

### 1.1. Database (Prisma)
Sử dụng model `User` đã được định nghĩa trong `auth-register-plan.md`.
- Đảm bảo trường `email` đã được đánh Index để tối ưu tốc độ truy vấn khi đăng nhập.

### 1.2. Cache (Redis)
Sử dụng Redis để quản lý Token và Blacklist theo quy chuẩn bảo mật của dự án.
- **Key format cho Refresh Token (JTI):** `refreshtoken:{userId}:{jti}`
- **Key format cho Blacklist Access Token:** `blacklist:{accessToken}` (Lưu khi user logout nhưng token vẫn còn hạn).

---

## 2. Giao kèo API (API Contract)

### 2.1. Đăng nhập (Login)
- **Method:** `POST`
- **Route:** `/api/v1/auth/login`
- **Auth required:** No
- **Request Body (LoginDTO):**
```json
{
  "email": "vana@example.com",
  "password": "StrongPassword123!"
}
```
- **Response Payload (Success - 200 OK):**
```json
{
  "status": "success",
  "message": "Đăng nhập thành công",
  "data": {
    "accessToken": "eyJhbGci...",
    "user": {
      "id": 1,
      "fullName": "Nguyen Van A",
      "email": "vana@example.com",
      "role": "CUSTOMER"
    }
  }
}
```
- **Cookies:** `refreshToken` được set trong Header `Set-Cookie` (HttpOnly, Secure, SameSite=Strict).

### 2.2. Làm mới Token (Refresh Token)
- **Method:** `POST`
- **Route:** `/api/v1/auth/refresh`
- **Auth required:** No (Sử dụng Refresh Token từ Cookie)
- **Request:** Tự động lấy `refreshToken` từ Cookie.
- **Response Payload (Success - 200 OK):**
```json
{
  "status": "success",
  "data": {
    "accessToken": "new_access_token_here"
  }
}
```
- **Action:** Thu hồi (Xóa) Refresh Token cũ trong Redis và cấp phát Refresh Token mới (Rotation).

### 2.3. Đăng xuất (Logout)
- **Method:** `POST`
- **Route:** `/api/v1/auth/logout`
- **Auth required:** Yes (Access Token)
- **Action:** 
  1. Xóa Refresh Token của user trong Redis.
  2. Đưa Access Token hiện tại vào Blacklist trên Redis với TTL bằng thời hạn còn lại của token.
- **Response Payload (Success - 200 OK):**
```json
{
  "status": "success",
  "message": "Đăng xuất thành công"
}
```

### 2.4. Lấy thông tin cá nhân (Get Profile)
- **Method:** `GET`
- **Route:** `/api/v1/auth/me`
- **Auth required:** Yes
- **Response Payload (Success - 200 OK):**
```json
{
  "status": "success",
  "data": {
    "user": {
      "id": 1,
      "fullName": "Nguyen Van A",
      "email": "vana@example.com",
      "role": "CUSTOMER"
    }
  }
}
```

---

## 3. Xử lý logic & Kiến trúc (Logic & Architecture)

### 3.1. Chiến lược JWT & Redis
- **Access Token:** Hạn dùng ngắn (15 phút). Chứa `userId`, `role`.
- **Refresh Token:** Hạn dùng dài (7 ngày). Lưu `jti` (JWT ID) vào Redis thay vì lưu toàn bộ token.
- **Rotation:** Mỗi lần refresh, hệ thống BẮT BUỘC đổi cả Access Token và Refresh Token. Nếu phát hiện Refresh Token cũ bị sử dụng lại -> Xóa toàn bộ session của user đó (Security Alert).

### 3.2. Middleware & Guard
1. **AuthGuard**:
   - Parse Access Token từ Header.
   - Kiểm tra xem token có nằm trong **Blacklist** của Redis không. Nếu có -> 401 Unauthorized.
   - Verify token bằng Secret Key.
   - Gắn `user` object vào Request.

### 3.3. Bảo mật mật khẩu
- Sử dụng `bcrypt.compare()` để xác thực mật khẩu.
- CẤM trả về field `password` trong bất kỳ API response nào.

---

## 4. Kế hoạch triển khai (Implementation Steps)

1. Cài đặt các thư viện: `@nestjs/jwt`, `passport-jwt`, `ioredis`, `cookie-parser`.
2. Tạo `JwtStrategy` và `AuthGuard`.
3. Viết `AuthService` xử lý: `login`, `refreshTokens`, `logout`.
4. Viết `RedisService` để wrap các thao tác với Redis (get, set, del, blacklist).
5. Tích hợp `cookie-parser` vào `main.ts` để đọc/ghi Refresh Token HttpOnly.
6. Hoàn thiện `AuthController` với các endpoint đã định nghĩa.
