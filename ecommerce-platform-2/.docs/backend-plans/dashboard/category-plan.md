# BACKEND PLAN: QUẢN LÝ CHUYÊN MỤC (CATEGORY MANAGEMENT)

Bản kế hoạch này thiết lập kiến trúc Back-end cho module Quản lý chuyên mục sản phẩm, bao gồm thiết kế dữ liệu, định nghĩa API và cơ chế caching để đảm bảo hiệu năng cao nhất.

## 1. Thiết kế Dữ liệu (Database Schema)

Sử dụng bảng `categories` đã có sẵn trong Prisma Schema, bổ sung các chỉ mục và logic xử lý cây (Tree Structure).

### Bảng: `categories` (Đã tồn tại)

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `Int` | PK, Autoincrement | ID duy nhất |
| `name` | `String` | Not Null | Tên chuyên mục |
| `slug` | `String` | Unique, Not Null | Slug URL (vd: `dien-thoai`) |
| `iconUrl` | `String` | Nullable, Text | Link ảnh icon chuyên mục |
| `parentId` | `Int` | FK (categories.id) | ID chuyên mục cha (Cấu trúc cây) |
| `isActive` | `Boolean` | Default: `true` | Trạng thái hiển thị |
| `createdAt` | `DateTime` | Default: `now()` | Ngày tạo |
| `updatedAt` | `DateTime` | UpdatedAt | Ngày cập nhật |
| `deletedAt` | `DateTime` | Nullable | Hỗ trợ Soft Delete |

**Chỉ mục (Indexing):**
- `@@index([parentId])`: Tối ưu truy vấn lấy danh sách con.
- `@@index([isActive])`: Tối ưu lọc chuyên mục đang hoạt động.
- `@@unique([slug])`: Đảm bảo slug không trùng lặp.

---

## 2. Giao kèo API (API Contract)

Toàn bộ API thuộc prefix `/api/v1/categories`. Các API thay đổi dữ liệu yêu cầu quyền `ADMIN` hoặc `STAFF`.

### 2.1. Lấy danh sách chuyên mục (Phân trang & Lọc)
- **Method:** `GET`
- **Route:** `/api/v1/categories`
- **Query Params:**
  - `page`: default `1`
  - `limit`: default `10`
  - `search`: Tìm kiếm theo tên (Partial match)
  - `parentId`: Lọc theo chuyên mục cha
  - `isActive`: Lọc theo trạng thái
- **Response (Success):**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Điện thoại",
      "slug": "dien-thoai",
      "iconUrl": "...",
      "parentId": null,
      "isActive": true,
      "parent": null,
      "childrenCount": 5
    }
  ],
  "meta": {
    "total": 50,
    "page": 1,
    "limit": 10,
    "totalPages": 5
  }
}
```

### 2.2. Lấy toàn bộ cây chuyên mục (Cho Dropdown/Menu)
- **Method:** `GET`
- **Route:** `/api/v1/categories/tree`
- **Description:** Trả về cấu trúc lồng nhau, phục vụ hiển thị menu hoặc chọn chuyên mục cha.
- **Caching:** Sử dụng Redis (TTL: 1 tiếng) vì dữ liệu này ít thay đổi.

### 2.3. Lấy chi tiết chuyên mục
- **Method:** `GET`
- **Route:** `/api/v1/categories/:id`
- **Response:** Object chuyên mục đầy đủ thông tin.

### 2.4. Tạo chuyên mục mới
- **Method:** `POST`
- **Route:** `/api/v1/categories`
- **Auth:** Required (`ADMIN`, `STAFF`)
- **Payload:**
```json
{
  "name": "IPhone",
  "parentId": 1,
  "iconUrl": "...",
  "isActive": true
}
```
- **Logic:** Tự động tạo `slug` từ `name` bằng `slugify`.

### 2.5. Cập nhật chuyên mục
- **Method:** `PUT`
- **Route:** `/api/v1/categories/:id`
- **Auth:** Required (`ADMIN`, `STAFF`)
- **Payload:** Tương tự Create (Partial update).

### 2.6. Xóa chuyên mục
- **Method:** `DELETE`
- **Route:** `/api/v1/categories/:id`
- **Auth:** Required (`ADMIN`)
- **Logic:** 
  - Kiểm tra nếu có sản phẩm thuộc chuyên mục -> Không cho xóa hoặc yêu cầu chuyển sản phẩm sang chuyên mục khác.
  - Sử dụng Soft Delete (`deletedAt`).
  - Xóa cache Redis `/categories/tree` sau khi xóa thành công.

---

## 3. Caching & Hiệu năng (Architecture)

### 3.1. Redis Caching
- **Key:** `cache:categories:tree`
- **Trigger xóa cache:** Khi có bất kỳ hành động `POST`, `PUT`, `DELETE` nào thành công trên bảng `categories`.
- **Mục tiêu:** Giảm tải cho MySQL khi người dùng truy cập trang chủ hoặc trang danh sách sản phẩm cần load menu chuyên mục.

### 3.2. Middleware & Validation
- Sử dụng `class-validator` và `class-transformer` để validate input DTO.
- `SlugService`: Tạo slug chuẩn SEO, xử lý trùng lặp slug (thêm hậu tố `-1`, `-2` nếu cần).

---

✅ Đã hoàn tất bản quy hoạch Back-end tại file `.docs/backend-plans/category-plan.md`. Sẵn sàng cho Antigravity thi công API.
