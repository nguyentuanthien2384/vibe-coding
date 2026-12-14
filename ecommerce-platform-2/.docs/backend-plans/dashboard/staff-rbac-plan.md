# BACKEND PLAN: QUẢN LÝ NHÂN VIÊN & PHÂN QUYỀN (RBAC)

Bản kế hoạch này thiết kế hạ tầng cho module Quản lý nhân sự, Nhóm quyền (Roles) và cơ chế cấp quyền bổ sung (Permission Overrides) cho TechBite.

## 1. Thiết kế Dữ liệu (Database Schema)

Sử dụng Prisma ORM với MySQL. Chúng ta sẽ mở rộng bảng `User` hiện có và thêm bảng `Role`.

### 1.1. Bảng `Role` (Nhóm quyền)
Lưu trữ định nghĩa các chức danh và bộ quyền hạn đi kèm.

| Trường | Kiểu dữ liệu | Mô tả |
| :--- | :--- | :--- |
| `id` | `String` (UUID) | Khóa chính. |
| `name` | `String` | Tên nhóm quyền (VD: Biên tập viên, Quản lý kho). |
| `description` | `String`? | Mô tả chi tiết chức năng của nhóm. |
| `permissions` | `Json` | Mảng các mã quyền (VD: `["VIEW_PRODUCTS", "MANAGE_ORDERS"]`). |
| `isSystem` | `Boolean` | `true` nếu là nhóm hệ thống (không được xóa, VD: Super Admin). |
| `createdAt` | `DateTime` | Thời gian tạo. |
| `updatedAt` | `DateTime` | Thời gian cập nhật. |

### 1.2. Bảng `User` (Cập nhật)
Bổ sung các trường phục vụ phân quyền và quản lý nhân sự.

| Trường | Kiểu dữ liệu | Mô tả |
| :--- | :--- | :--- |
| `roleGroup` | `String`? | ID tham chiếu đến bảng `Role`. |
| `extraPermissions` | `Json`? | Mảng các mã quyền bổ sung riêng cho User này (Override). |
| `phone` | `String`? | Số điện thoại nhân viên. |
| `isActive` | `Boolean` | Trạng thái hoạt động (mặc định `true`). |
| `internalNotes` | `Text`? | Ghi chú nội bộ về nhân viên. |
| `lastLogin` | `DateTime`? | Ghi nhận lần cuối đăng nhập. |

### 1.3. Quan hệ (Relationships)
- `User` thuộc về 1 `Role` (Many-to-One).
- `Role` có nhiều `User` (One-to-Many).

---

## 2. Giao kèo API (API Contract)

Toàn bộ API yêu cầu xác thực `ADMIN` hoặc có quyền `MANAGE_STAFF`.

### 2.1. Quản lý Nhóm quyền (Roles)

| Method | Route | Request Body | Mô tả |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/roles` | - | Lấy danh sách nhóm quyền & số lượng user thuộc nhóm. |
| `POST` | `/api/v1/roles` | `CreateRoleDto` | Tạo nhóm quyền mới (name, description, permissions). |
| `PATCH` | `/api/v1/roles/:id` | `UpdateRoleDto` | Cập nhật tên, mô tả hoặc bộ quyền của nhóm. |
| `DELETE` | `/api/v1/roles/:id` | - | Xóa nhóm quyền (không được xóa nhóm `isSystem`). |

### 2.2. Quản lý Nhân viên (Staff)

| Method | Route | Request Body | Mô tả |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/staff` | `QueryDto` | Lấy danh sách user có role `ADMIN` hoặc `STAFF`. |
| `GET` | `/api/v1/staff/:id` | - | Lấy thông tin chi tiết & lịch sử hoạt động của 1 nhân viên. |
| `POST` | `/api/v1/staff` | `CreateStaffDto` | Tạo tài khoản nhân viên mới (tự động hash mật khẩu). |
| `PATCH` | `/api/v1/staff/:id` | `UpdateStaffDto` | Cập nhật thông tin, thay đổi `roleGroup`. |
| `PATCH` | `/api/v1/staff/:id/overrides` | `PermissionsDto` | Cấp/Thu hồi các đặc quyền bổ sung (Extra Permissions). |
| `DELETE` | `/api/v1/staff/:id` | - | Khóa/Xóa tài khoản nhân viên. |

---

## 3. Kiến trúc & Xử lý Logic

### 3.1. Middleware Phân quyền (Permission Guard)
Thay vì chỉ check `Role === 'ADMIN'`, chúng ta sẽ viết một `PermissionsGuard` để kiểm tra:
1.  Lấy `roleId` và `extraPermissions` của User từ Database (có thể cache vào Redis sau khi login).
2.  Lấy bộ quyền của `Role` đó.
3.  **Hợp nhất quyền**: `FinalPermissions = RolePermissions ∪ ExtraPermissions`.
4.  Kiểm tra xem `FinalPermissions` có chứa mã quyền yêu cầu cho API đó không.

### 3.2. Bảo mật & Caching
- **Redis Cache**: Lưu bộ quyền của User vào Redis với Key `user_perms:{userId}` khi user đăng nhập. Xóa cache này ngay lập tức khi Admin cập nhật Role hoặc Overrides của User đó.
- **Audit Logs**: Mọi hành động thay đổi quyền hạn hoặc thông tin nhân sự BẮT BUỘC phải được ghi log vào bảng `ActivityLog` (đã có trong thiết kế Frontend) để truy vết.

### 3.3. Tác vụ nền (Background Jobs)
- **Email thông báo**: Khi tạo tài khoản nhân viên mới, đẩy tác vụ gửi email "Thông tin tài khoản & Mật khẩu khởi tạo" vào **BullMQ** để xử lý ngầm, đảm bảo API phản hồi nhanh.

---

✅ Đã hoàn tất bản quy hoạch Back-end tại file `.docs/backend-plans/staff-rbac-plan.md`. Sẵn sàng cho Antigravity thi công API.
