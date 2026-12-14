# KẾ HOẠCH KIẾN TRÚC BACK-END: HỆ THỐNG CẤU HÌNH (SETTINGS DETAILED)

Dựa trên yêu cầu mở rộng các phần cấu hình hệ thống bao gồm: Cấu hình chung, Menu navigation, Thông tin & SEO, và Cấu hình Email.

## 1. THIẾT KẾ DỮ LIỆU (DATABASE SCHEMA)

Sử dụng bảng `Setting` đã có trong hệ thống để lưu trữ các tham số dưới dạng Key-Value.

### 1.1. Cấu trúc bảng `Setting` (Nhắc lại)

| Trường | Kiểu dữ liệu | Mô tả | Ràng buộc |
| :--- | :--- | :--- | :--- |
| `key` | `String` | Định danh duy nhất (VD: `site_logo`) | `Unique`, `PK` |
| `value` | `Json` | Giá trị (Chuỗi, Số, Mảng hoặc Object) | `NotNull` |
| `group` | `String` | Phân nhóm để query nhanh | `Index` |
| `updatedAt` | `DateTime` | Thời gian cập nhật | `UpdatedAt` |

### 1.2. Danh mục các Key cấu hình dự kiến

#### Nhóm 1: Cấu hình chung (`group: 'general'`)
- `site_name`: Tên website hiển thị trên trình duyệt.
- `site_description`: Mô tả ngắn về website.
- `site_logo`: URL ảnh logo chính.
- `site_favicon`: URL ảnh favicon.
- `maintenance_mode`: Trạng thái bảo trì (`boolean`).

#### Nhóm 2: Menu Navigation (`group: 'navigation'`)
- `header_menu`: Danh sách menu chính trên header (Dạng Tree JSON).
- `footer_menu`: Danh sách menu dưới footer (Dạng Tree JSON).
- **Cấu trúc Item**: `{ label: string, url: string, children?: MenuItem[], target?: '_blank' | '_self' }`.

#### Nhóm 3: Thông tin & SEO (`group: 'info_seo'`)
- **Thông tin**:
  - `company_name`: Tên công ty/cửa hàng chính thức.
  - `address`: Địa chỉ văn phòng/cửa hàng.
  - `hotline`: Số điện thoại hỗ trợ.
  - `email`: Email liên hệ.
  - `social_links`: Mảng các mạng xã hội `[{ platform: 'facebook', url: '...' }]`.
- **SEO (Mới)**:
  - `meta_title`: Tiêu đề mặc định cho các trang không có SEO riêng.
  - `meta_description`: Mô tả SEO mặc định.
  - `meta_keywords`: Từ khóa SEO mặc định.
  - `og_image`: Ảnh chia sẻ mạng xã hội mặc định (Open Graph Image).

#### Nhóm 4: Cấu hình Email (`group: 'email'`)
- `mail_host`: SMTP Host (VD: smtp.gmail.com).
- `mail_port`: SMTP Port (VD: 587 hoặc 465).
- `mail_user`: Tài khoản đăng nhập email.
- `mail_pass`: Mật khẩu (Cần mã hóa hoặc bảo mật lớp transport).
- `mail_encryption`: Phương thức mã hóa (`tls`, `ssl`, `none`).
- `mail_from_address`: Email người gửi hiển thị.
- `mail_from_name`: Tên người gửi hiển thị.

---

## 2. GIAO KÈO API (API CONTRACT)

Tất cả các API này yêu cầu quyền `ADMIN`.

### 2.1. Lấy cấu hình theo nhóm
- **Method**: `GET`
- **Route**: `/api/v1/dashboard/settings/:group`
- **Response Success**:
  ```json
  {
    "group": "general",
    "settings": {
      "site_name": "TechBite Ecommerce",
      "site_logo": "https://...",
      "maintenance_mode": false
    }
  }
  ```

### 2.2. Cập nhật cấu hình hàng loạt
- **Method**: `PATCH`
- **Route**: `/api/v1/dashboard/settings/bulk`
- **Request Body**:
  ```json
  {
    "group": "email",
    "settings": [
      { "key": "mail_host", "value": "smtp.gmail.com" },
      { "key": "mail_port", "value": 587 }
    ]
  }
  ```
- **Logic Backend**: 
  - Sử dụng `prisma.setting.upsert` trong một vòng lặp hoặc `Transaction`.
  - Nếu `group` thay đổi, cập nhật trường `group` cho key đó.

### 2.3. Upload tài sản cấu hình (Logo/Favicon/SEO Image)
- **Method**: `POST`
- **Route**: `/api/v1/dashboard/settings/upload`
- **Body**: `Multipart/form-data` (field: `file`)
- **Response**: `{ "url": "https://storage.com/path/to/image.png" }`

---

## 3. XỬ LÝ BẤT ĐỒNG BỘ & CACHING

### 3.1. Caching (Redis)
- **Vấn đề**: `Settings` được gọi ở mọi trang ở Frontend (Client Side) để hiển thị Logo, Menu, SEO.
- **Giải pháp**: 
  - Lưu cache theo group vào Redis: `settings:group:{name}`.
  - Khi có lệnh `PATCH`, thực hiện `DEL settings:group:*` để xóa toàn bộ cache cấu hình.
  - Thời gian tồn tại (TTL): 24h (vì dữ liệu này rất ít thay đổi).

### 3.2. Kiểm tra kết nối Email (Background Job)
- Khi người dùng bấm "Test Connection" trong phần Cấu hình Email:
  - Backend tạo một Job gửi thử một email đơn giản đến `mail_from_address`.
  - Sử dụng `Nodemailer` kết hợp với cấu hình vừa nhập.
  - Trả về kết quả Thành công/Thất bại ngay lập tức (Sync) hoặc thông báo qua Socket nếu xử lý lâu.

### 3.3. Bảo mật thông tin nhạy cảm
- Trường `mail_pass` khi trả về qua API `GET` phải được ẩn đi (VD: `********`) hoặc không trả về nếu không cần thiết.
- Chỉ cập nhật `mail_pass` nếu người dùng nhập giá trị mới (không được để trống khi lưu nếu muốn giữ pass cũ).

---

## BÁO CÁO KẾT QUẢ
✅ Đã hoàn tất bản quy hoạch Back-end tại file `.docs/backend-plans/dashboard/06-settings-detailed-plan.md`. Sẵn sàng cho Antigravity thi công API.
