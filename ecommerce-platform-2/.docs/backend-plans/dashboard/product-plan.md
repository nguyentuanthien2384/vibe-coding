# BACKEND PLAN: QUẢN LÝ SẢN PHẨM (PRODUCT MANAGEMENT)

Bản kế hoạch này thiết lập kiến trúc Back-end cho module Quản lý sản phẩm trong hệ thống Dashboard, bao gồm thiết kế dữ liệu, định nghĩa API và cơ chế đồng bộ dữ liệu.

## 1. Thiết kế Dữ liệu (Database Schema)

Sử dụng bảng `products` đã có sẵn trong Prisma Schema.

### Bảng: `products` (Đã tồn tại)

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `Int` | PK, Autoincrement | ID duy nhất |
| `name` | `String` | Not Null | Tên sản phẩm |
| `slug` | `String` | Unique, Not Null | Slug URL chuẩn SEO |
| `price` | `Decimal` | Not Null | Giá gốc |
| `salePrice` | `Decimal` | Nullable | Giá khuyến mãi |
| `stock` | `Int` | Not Null | Số lượng tồn kho |
| `imageUrl` | `String` | Not Null | Ảnh đại diện chính |
| `galleryUrls` | `Json` | Nullable | Mảng chứa các ảnh bổ sung |
| `shortDescription`| `Json` | Nullable | Mô tả ngắn (JSON từ Editor) |
| `longDescription` | `Json` | Nullable | Mô tả chi tiết (JSON từ Editor) |
| `categoryId` | `Int` | FK (categories.id) | Thuộc chuyên mục nào |
| `isFeatured` | `Boolean` | Default: `false` | Sản phẩm nổi bật |
| `isActive` | `Boolean` | Default: `true` | Trạng thái kinh doanh |
| `salesCount` | `Int` | Default: `0` | Số lượng đã bán (Read-only) |
| `createdAt` | `DateTime` | Default: `now()` | Ngày tạo |
| `updatedAt` | `DateTime` | UpdatedAt | Ngày cập nhật |
| `deletedAt` | `DateTime` | Nullable | Hỗ trợ Soft Delete |

**Lưu ý quan trọng:**
- `shortDescription` và `longDescription` lưu trữ dạng **JSON** được xuất ra từ Editor (TipTap), tuyệt đối không lưu HTML rác.

---

## 2. Giao kèo API (API Contract)

Toàn bộ API quản trị thuộc prefix `/api/v1/dashboard/products`. Yêu cầu quyền `ADMIN` hoặc `STAFF`.

### 2.1. Lấy danh sách sản phẩm quản trị
- **Method:** `GET`
- **Route:** `/api/v1/dashboard/products`
- **Query Params:**
  - `page`: default `1`
  - `limit`: default `10`
  - `search`: Tìm kiếm theo tên hoặc slug
  - `categoryId`: Lọc theo chuyên mục
  - `isActive`: Lọc theo trạng thái (Ẩn/Hiện)
- **Response:** Danh sách sản phẩm đầy đủ trường dữ liệu.

### 2.2. Lấy chi tiết sản phẩm để chỉnh sửa
- **Method:** `GET`
- **Route:** `/api/v1/dashboard/products/:id`
- **Response:** Object sản phẩm bao gồm cả các trường ẩn.

### 2.3. Thêm mới sản phẩm
- **Method:** `POST`
- **Route:** `/api/v1/dashboard/products`
- **Auth:** `ADMIN`, `STAFF`
- **Payload:**
```json
{
  "name": "Khô Gà Lá Chanh",
  "price": 50000,
  "salePrice": 45000,
  "stock": 100,
  "imageUrl": "...",
  "galleryUrls": ["...", "..."],
  "shortDescription": {...},
  "longDescription": {...},
  "categoryId": 1,
  "isActive": true,
  "isFeatured": false
}
```
- **Logic:** Tự động tạo `slug` duy nhất từ `name`.

### 2.4. Cập nhật sản phẩm
- **Method:** `PUT`
- **Route:** `/api/v1/dashboard/products/:id`
- **Auth:** `ADMIN`, `STAFF`
- **Payload:** Tương tự Create (Hỗ trợ Partial Update).
- **Logic:** Nếu đổi tên, phải cập nhật lại `slug` tương ứng.

### 2.5. Xóa sản phẩm (Soft Delete)
- **Method:** `DELETE`
- **Route:** `/api/v1/dashboard/products/:id`
- **Auth:** `ADMIN`
- **Logic:** Cập nhật `deletedAt`, không xóa cứng khỏi DB để giữ lịch sử Order.

---

## 3. Architecture & Caching

### 3.1. Đồng bộ Caching
Mọi hành động thay đổi dữ liệu (`POST`, `PUT`, `DELETE`) trên sản phẩm phải kích hoạt cơ chế xóa cache ở Frontend:
- **Xóa cache danh sách:** `cache:products:*`
- **Xóa cache chi tiết:** `cache:product:detail:<id>` và `cache:product:detail:<slug>`

### 3.2. Middleware & Validation
- **Upload Image Middleware:** Xử lý upload ảnh lên Storage trước khi lưu path vào DB.
- **SlugService:** Đảm bảo slug luôn duy nhất.
- **Inventory Guard:** Đảm bảo `stock` không bao giờ < 0 khi cập nhật.

---

✅ Đã hoàn tất bản quy hoạch Back-end tại file `.docs/backend-plans/dashboard/product-plan.md`. Sẵn sàng cho Antigravity thi công API.
