# KẾ HOẠCH KIẾN TRÚC BACK-END: SETTINGS & BANNER MANAGEMENT

## 1. THIẾT KẾ DỮ LIỆU (DATABASE SCHEMA)

Sử dụng Prisma ORM. Chúng ta cần một cấu trúc linh hoạt để lưu các cài đặt đơn lẻ (Logo, Hotline) và các cài đặt dạng danh sách (Banners).

### 1.1. Cập nhật bảng `Banner`
Cần thêm trường `sortOrder` để hỗ trợ tính năng sắp xếp thứ tự hiển thị ngoài Frontend.

| Trường | Kiểu dữ liệu | Mô tả | Ràng buộc |
| :--- | :--- | :--- | :--- |
| `id` | `Int` | ID tự tăng | `PK` |
| `title` | `String` | Tiêu đề banner | `NotNull` |
| `subtitle` | `String` | Phụ đề/Mô tả ngắn | `Nullable` |
| `imageUrl` | `String` | Đường dẫn ảnh | `NotNull`, `Text` |
| `linkUrl` | `String` | Link điều hướng khi click | `Nullable` |
| `position` | `Enum` | Vị trí hiển thị | `HOME_HERO`, `PRODUCT_LIST_TOP` |
| `sortOrder` | `Int` | Thứ tự ưu tiên | `Default: 0` |
| `isActive` | `Boolean` | Trạng thái hiển thị | `Default: true` |
| `createdAt` | `DateTime` | Thời gian tạo | `Default: now()` |
| `updatedAt` | `DateTime` | Thời gian cập nhật | `UpdatedAt` |

### 1.2. Bảng `Setting` (Cấu hình hệ thống)
Lưu trữ các thông tin cấu hình chung của website.

| Trường | Kiểu dữ liệu | Mô tả | Ràng buộc |
| :--- | :--- | :--- | :--- |
| `id` | `Int` | ID tự tăng | `PK` |
| `key` | `String` | Mã định danh cấu hình (VD: `site_name`) | `Unique`, `NotNull` |
| `value` | `Json` | Giá trị cấu hình (Lưu string, number hoặc object) | `NotNull` |
| `group` | `String` | Phân nhóm (general, contact, smtp, social) | `Default: 'general'` |
| `updatedAt` | `DateTime` | Thời gian cập nhật cuối | `UpdatedAt` |

---

## 2. GIAO KÈO API (API CONTRACT)

Prefix: `/api/v1/dashboard`

### 2.1. Quản lý Banner
- **`GET /banners`**: Lấy danh sách toàn bộ banner (Admin). Hỗ trợ lọc theo `position`.
- **`POST /banners`**: Tạo mới banner.
- **`PATCH /banners/:id`**: Cập nhật thông tin banner.
- **`DELETE /banners/:id`**: Xóa banner (Soft delete bằng cách cập nhật `deletedAt`).
- **`PATCH /banners/reorder`**: Cập nhật thứ tự sắp xếp hàng loạt.
  - Body: `[{ id: number, sortOrder: number }]`

### 2.2. Quản lý Settings
- **`GET /settings`**: Lấy toàn bộ cấu hình hệ thống.
  - Trả về dạng Object gom nhóm: `{ general: {...}, contact: {...} }`.
- **`PATCH /settings`**: Cập nhật cấu hình hàng loạt.
  - Body: `[{ key: string, value: any }]`
  - Logic: Sử dụng `upsert` để cập nhật nếu đã có hoặc tạo mới nếu chưa tồn tại.

---

## 3. XỬ LÝ LOGIC & HIỆU NĂNG

### 3.1. Media Handling (Xử lý hình ảnh)
- Khi upload ảnh cho Banner hoặc Logo, hệ thống sẽ lưu vào thư mục `public/uploads/settings`.
- Tự động xóa file cũ trên storage khi User cập nhật ảnh mới hoặc xóa banner để tiết kiệm dung lượng.

### 3.2. Caching (Tối ưu hóa)
- **Settings** là dữ liệu ít thay đổi nhưng được truy vấn ở mọi trang (Header, Footer).
- **Chiến lược**:
  - Cache toàn bộ `Settings` vào Redis với key `system_settings`.
  - Mỗi khi có lệnh `PATCH /settings`, hệ thống sẽ thực hiện **Cache Invalidation** (Xóa cache cũ) để Frontend nhận dữ liệu mới ngay lập tức.

### 3.3. Dữ liệu mặc định (Seeding)
- Cần chuẩn bị file seed để khởi tạo các key bắt buộc:
  - `site_name`, `site_logo`, `hotline`, `email_support`.
  - Cấu hình SMTP để gửi mail thông báo.

---

## 4. KẾ HOẠCH TRIỂN KHAI

1.  **Bước 1**: Cập nhật file `schema.prisma`, chạy `npx prisma migrate dev`.
2.  **Bước 2**: Xây dựng `SettingsService` với logic `getGroups` và `updateBulk`.
3.  **Bước 3**: Xây dựng `BannerService` hỗ trợ sắp xếp.
4.  **Bước 4**: Tích hợp Redis Cache vào các API Get Settings ngoài Frontend.
