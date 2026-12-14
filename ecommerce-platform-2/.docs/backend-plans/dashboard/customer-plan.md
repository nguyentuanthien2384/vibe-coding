# BACKEND PLAN: QUẢN LÝ KHÁCH HÀNG (CUSTOMER MANAGEMENT)

Bản quy hoạch hệ thống Back-end cho module quản lý khách hàng trong dashboard TechBite.

## 1. Thiết kế Dữ liệu (Database Schema)

Module này chủ yếu khai thác dữ liệu từ các bảng hiện có. Không cần tạo thêm bảng mới, nhưng cần đảm bảo các Index để tối ưu truy vấn tìm kiếm khách hàng.

### Các bảng liên quan:
- **`users`**: Lưu thông tin khách hàng có tài khoản (`role: 'CUSTOMER'`).
- **`addresses`**: Lưu danh sách địa chỉ của khách hàng.
- **`orders`**: Lưu lịch sử đơn hàng. Dùng để thống kê chi tiêu và lấy thông tin khách hàng vãng lai (`userId: null`).

### Đề xuất Indexing (Nếu chưa có):
- `users`: Index trên `fullName` (để search name), `isActive`, `createdAt`.
- `orders`: Index trên `email`, `phone` (để nhanh chóng gộp khách hàng vãng lai).

---

## 2. Giao kèo API (API Contract)

Toàn bộ API trong module này yêu cầu xác thực và phân quyền: `Roles(UserRole.ADMIN, UserRole.STAFF)`.

### 2.1. Lấy danh sách khách hàng
- **Method**: `GET`
- **Route**: `/api/v1/customers`
- **Query Params**:
  - `page`: default 1
  - `limit`: default 10
  - `search`: Tìm theo tên, email, số điện thoại.
  - `role`: `CUSTOMER` (mặc định) hoặc `GUEST` (khách vãng lai).
  - `status`: `active`, `inactive` (chỉ áp dụng cho registered users).
- **Response Success (200)**:
  ```json
  {
    "data": [
      {
        "id": 1, // Hoặc email đối với GUEST
        "type": "REGISTERED", // "REGISTERED" | "GUEST"
        "fullName": "Nguyen Van A",
        "email": "a@gmail.com",
        "phone": "0901234567",
        "status": true,
        "orderCount": 5,
        "totalSpent": 1500000,
        "createdAt": "2024-03-20T..."
      }
    ],
    "meta": {
      "total": 100,
      "page": 1,
      "limit": 10,
      "totalPages": 10
    }
  }
  ```

### 2.2. Lấy chi tiết khách hàng
- **Method**: `GET`
- **Route**: `/api/v1/customers/:id` (id có thể là userId hoặc email nếu là GUEST)
- **Response Success (200)**:
  ```json
  {
    "profile": {
      "id": 1,
      "fullName": "Nguyen Van A",
      "email": "a@gmail.com",
      "phone": "0901234567",
      "role": "CUSTOMER",
      "isActive": true,
      "createdAt": "..."
    },
    "addresses": [
      {
        "id": 1,
        "province": "Hà Nội",
        "district": "Cầu Giấy",
        "ward": "Dịch Vọng",
        "addressDetail": "Số 1 Duy Tân",
        "isDefault": true
      }
    ],
    "orders": {
      "data": [...],
      "meta": { "total": 5, ... }
    },
    "stats": {
      "totalSpent": 1500000,
      "lastOrderAt": "..."
    }
  }
  ```

### 2.3. Cập nhật trạng thái khách hàng
- **Method**: `PATCH`
- **Route**: `/api/v1/customers/:id/status`
- **Body**: `{ "isActive": boolean }`
- **Constraint**: Chỉ áp dụng cho khách hàng có tài khoản.

### 2.4. Tạo khách hàng thủ công
- **Method**: `POST`
- **Route**: `/api/v1/customers`
- **Body**:
  ```json
  {
    "fullName": "string",
    "email": "string",
    "phone": "string",
    "password": "string" // Mặc định hoặc tự sinh
  }
  ```

---

## 3. Xử lý Bất đồng bộ & Caching (Architecture)

### 3.1. Logic gộp Khách hàng Vãng lai (Guest logic)
- Khi gọi danh sách với `role=GUEST`, Service sẽ thực hiện:
  - Query bảng `orders` lấy danh sách duy nhất các cặp `email, fullName, phone` nơi `userId IS NULL`.
  - Phân trang trên kết quả này.

### 3.2. Caching
- Danh sách khách hàng thường xuyên biến động (khi có order mới hoặc thay đổi status), không nên cache quá lâu.
- Có thể cache **Thống kê tổng quan** (Tổng số khách hàng, khách hàng mới trong tháng) vào Redis với TTL 1 giờ.

### 3.3. Background Jobs
- Khi Quản trị viên thay đổi trạng thái khách hàng (`isActive: false`):
  - **BẮT BUỘC**: Xóa toàn bộ Refresh Token của user đó trong Redis và đưa Access Token vào Blacklist để ngắt phiên làm việc ngay lập tức.
  - Gửi email thông báo cho khách hàng về việc tài khoản bị khóa (Background job qua BullMQ).

---
✅ **Đã hoàn tất bản quy hoạch Back-end tại file .docs/backend-plans/dashboard/customer-plan.md. Sẵn sàng cho Antigravity thi công API.**
