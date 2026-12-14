# BACKEND PLAN: Authentication & User Registration

Bản quy hoạch hệ thống cho module Xác thực, trọng tâm là chức năng Đăng ký tài khoản khách hàng.

## 1. Thiết kế Dữ liệu (Database Schema)

Cần bổ sung các bảng và enum sau vào `schema.prisma`:

### 1.1. Enum: UserRole
Phân quyền người dùng theo tài liệu kiến trúc.
- `ADMIN`: Quản trị viên hệ thống.
- `STAFF`: Nhân viên quản lý.
- `CUSTOMER`: Khách hàng (Mặc định khi đăng ký).

### 1.2. Model: User
Lưu trữ thông tin định danh người dùng.

| Field | Type | Constraint | Description |
| :--- | :--- | :--- | :--- |
| `id` | `Int` | `PK, Autoincrement` | ID duy nhất. |
| `email` | `String` | `Unique` | Email đăng nhập. |
| `password` | `String` | | Mật khẩu đã hash (Bcrypt). |
| `fullName` | `String` | | Họ và tên người dùng. |
| `phone` | `String` | `Unique, Nullable` | Số điện thoại liên lạc. |
| `role` | `UserRole` | `Default: CUSTOMER` | Vai trò trong hệ thống. |
| `isActive` | `Boolean` | `Default: true` | Trạng thái tài khoản. |
| `createdAt` | `DateTime` | `Default: now()` | Thời điểm tạo. |
| `updatedAt` | `DateTime` | `Updated` | Thời điểm cập nhật cuối. |
| `deletedAt` | `DateTime` | `Nullable` | Hỗ trợ Soft Delete. |

**Indexes:**
- `@@index([email])`: Tối ưu tìm kiếm khi đăng nhập.
- `@@index([phone])`: Tối ưu kiểm tra trùng lặp.

---

## 2. Giao kèo API (API Contract)

### 2.1. Đăng ký tài khoản (Register)
- **Method:** `POST`
- **Route:** `/api/v1/auth/register`
- **Auth required:** No
- **Request Body (RegisterDTO):**
```json
{
  "fullName": "Nguyen Van A",
  "email": "vana@example.com",
  "phone": "0912345678",
  "password": "StrongPassword123!",
  "confirmPassword": "StrongPassword123!"
}
```
- **Validation Rules:**
  + `email`: Phải đúng định dạng email, không được để trống.
  + `fullName`: Không được để trống, tối thiểu 2 ký tự.
  + `password`: Tối thiểu 6 ký tự, bao gồm chữ và số.
  + `confirmPassword`: Phải khớp với `password`.
  + `phone`: Phải đúng định dạng số điện thoại Việt Nam (Regex).

- **Response Payload (Success - 201 Created):**
```json
{
  "status": "success",
  "message": "Đăng ký tài khoản thành công",
  "data": {
    "user": {
      "id": 1,
      "fullName": "Nguyen Van A",
      "email": "vana@example.com",
      "phone": "0912345678",
      "role": "CUSTOMER"
    }
  }
}
```
- **Response Payload (Error - 400 Bad Request):**
  + Email/Phone đã tồn tại.
  + Password confirm không khớp.
  + Dữ liệu không hợp lệ.

---

## 3. Xử lý logic & Kiến trúc (Logic & Architecture)

### 3.1. Quy trình xử lý (Flow)
1. **Validate**: Kiểm tra tính hợp lệ của dữ liệu đầu vào (DTO Validation).
2. **Check Existence**: Kiểm tra Email và Phone đã tồn tại trong DB chưa. Nếu có, ném lỗi `ConflictException`.
3. **Hashing**: Sử dụng `bcrypt` với `saltRound = 12` để hash mật khẩu.
4. **Persistence**: Lưu User vào DB thông qua Prisma.
5. **Post-process**: (Optional) Đẩy job gửi Email chào mừng vào Message Queue.
6. **Response**: Trả về thông tin User (CẤM trả về trường password).

### 3.2. Bảo mật & Hiệu năng
- **Bcrypt**: Bắt buộc hash mật khẩu trước khi lưu.
- **Prisma Middlewares/Hooks**: Có thể dùng để tự động xóa password khi trả về object.
- **Background Jobs**: Gửi email thông báo đăng ký thành công qua BullMQ (Redis) để không làm chậm response của user.

---

## 4. Kế hoạch triển khai (Implementation Steps)
1. Cập nhật `schema.prisma` và chạy `npx prisma migrate dev`.
2. Tạo `AuthModule`, `AuthService`, `AuthController`.
3. Cấu hình `ValidationPipe` toàn cục cho NestJS.
4. Viết logic xử lý lỗi tùy chỉnh (Exception Filters).
5. Tích hợp Redis (BullMQ) cho tác vụ gửi email (nếu cần mở rộng).
