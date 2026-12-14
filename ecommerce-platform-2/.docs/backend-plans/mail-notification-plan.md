# BACKEND PLAN: HỆ THỐNG THÔNG BÁO EMAIL (MAIL NOTIFICATION SYSTEM)

Bản kế hoạch thiết kế hệ thống gửi email tự động cho dự án TechBite, đảm bảo tính bất đồng bộ, hiệu năng cao và trải nghiệm người dùng chuyên nghiệp.

## 1. THIẾT KẾ DỮ LIỆU (DATABASE SCHEMA)

Cần bổ sung bảng `Notification` để lưu trữ lịch sử và trạng thái gửi mail.

### 1.1. Enums mới
- `NotificationType`: `ORDER_CONFIRM`, `REGISTER_SUCCESS`, `PASSWORD_CHANGED`, `SECURITY_ALERT`.
- `NotificationStatus`: `PENDING` (Chờ gửi), `SENT` (Đã gửi), `FAILED` (Thất bại).

### 1.2. Model: `Notification`
| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | `Int` | `PK`, `AI` | ID thông báo |
| `userId` | `Int` | `FK`, `Optional` | Liên kết với người dùng nhận mail |
| `type` | `NotificationType` | `Required` | Loại thông báo |
| `recipient` | `String` | `Required` | Email người nhận |
| `subject` | `String` | `Required` | Tiêu đề email |
| `template` | `String` | `Required` | Tên template (EJS/Handlebars) |
| `metadata` | `Json` | `Optional` | Biến số truyền vào template (VD: `{ "orderCode": "ORD123" }`) |
| `status` | `NotificationStatus` | `Default: PENDING` | Trạng thái gửi |
| `error` | `String` | `Text`, `Optional` | Lưu lỗi nếu gửi thất bại |
| `createdAt` | `DateTime` | `Default: now()` | Thời điểm tạo |
| `updatedAt` | `DateTime` | `UpdatedAt` | Thời điểm cập nhật cuối |

### 1.3. Cập nhật Model `User`
- Thêm quan hệ `notifications Notification[]`.

---

## 2. GIAO KÈO API (API CONTRACT)

Hầu hết các tác vụ gửi mail được kích hoạt nội bộ từ Business Logic. Tuy nhiên, cần API quản trị để giám sát.

### 2.1. Quản trị & Test (Admin Only)
- **POST `/api/v1/notifications/test-email`**
  - `Request Body`: `{ "email": "test@example.com", "type": "REGISTER_SUCCESS" }`
  - `Response`: `200 OK` (Đã đưa vào hàng chờ).
- **GET `/api/v1/notifications`**
  - `Query`: `page`, `limit`, `status`, `userId`.
  - `Response`: Danh sách log thông báo kèm phân trang.

---

## 3. KIẾN TRÚC & XỬ LÝ BẤT ĐỒNG BỘ (ARCHITECTURE & QUEUE)

BẮT BUỘC sử dụng cơ chế hàng chờ (Message Queue) để không chặn luồng chính của API.

### 3.1. Thành phần hệ thống
1.  **NotificationModule**: Quản lý nghiệp vụ tạo log và đẩy job vào Queue.
2.  **MailModule**: Cấu hình NestJS Mailer (Sử dụng Gmail/SendGrid/Mailtrap).
3.  **Queue Manager**: Sử dụng **BullMQ** kết hợp với **Redis**.
    - Queue name: `mail-queue`.
4.  **NotificationWorker**: Xử lý gửi mail ngầm.

### 3.2. Luồng xử lý (Flow)
1.  **Trigger**: Một sự kiện xảy ra (VD: OrderService hoàn tất tạo đơn).
2.  **Log creation**: NotificationService tạo bản ghi `Notification` với status `PENDING`.
3.  **Queue push**: Đẩy job `send-mail` vào BullMQ kèm `notificationId`.
4.  **Worker processing**:
    - Worker lấy job ra.
    - Đọc `notificationId` từ DB để lấy template và metadata.
    - Gọi Mailer để gửi mail thực tế.
    - Cập nhật status thành `SENT` hoặc `FAILED` (kèm error log).

### 3.3. Email Templates (Premium Aesthetics)
- Sử dụng **EJS** hoặc **Handlebars**.
- Style: Inline CSS (dùng Tailwind JIT compile sang inline nếu có thể, hoặc viết CSS thuần).
- Cấu trúc Template:
    - **Header**: Logo TechBite (Căn giữa).
    - **Body**: 
        - Lời chào cá nhân hóa.
        - Nội dung chính bọc trong thẻ div `rounded-2xl`, `bg-white`, `p-8`.
        - CTA Button: `bg-[#ff8c42]` (Brand Orange).
    - **Footer**: Thông tin liên hệ, link Social, nút Unsubscribe.

---

## 4. DANH SÁCH CÔNG VIỆC (BACKEND TASKLIST)
- [ ] Cập nhật `schema.prisma` và migrate database.
- [ ] Cài đặt thư viện: `@nestjs-modules/mailer`, `nodemailer`, `@nestjs/bullmq`, `bullmq`.
- [ ] Khởi tạo `NotificationModule`, `MailModule`.
- [ ] Viết `NotificationWorker` xử lý `mail-queue`.
- [ ] Thiết kế 4 bộ Template: Order Confirm, Welcome, Password Reset, Security Alert.
- [ ] Tích hợp gọi `NotificationService` tại:
    - `AuthService.register()`
    - `AuthService.changePassword()`
    - `AuthService.refreshTokenRotationLeak()` (Phát hiện Replay Attack)
    - `OrderService.createOrder()`

---
*"✅ Đã hoàn tất bản quy hoạch Back-end tại file .docs/backend-plans/08-mail-notification-plan.md. Sẵn sàng cho Antigravity thi công API."*
