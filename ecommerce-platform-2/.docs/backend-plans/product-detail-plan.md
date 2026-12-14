# BACKEND PLAN: CHI TIẾT SẢN PHẨM (PRODUCT DETAIL)

## 1. Thiết kế Dữ liệu (Database Schema)

Cập nhật bảng `Product` trong Prisma Schema để hỗ trợ đầy đủ thông tin hiển thị trên trang chi tiết và phục vụ SEO.

### Bảng: `products` (Cập nhật)
| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `galleryUrls` | `Json` | Optional | Mảng chứa danh sách URL ảnh gallery |
| `shortDescription` | `String` | Optional | Mô tả ngắn gọn (hiển thị cạnh giá) |
| `longDescription` | `Text` | Optional | Mô tả chi tiết (hỗ trợ xuống dòng) |

---

## 2. Giao kèo API (API Contract)

### API: Lấy chi tiết sản phẩm
- **Method**: `GET`
- **Route**: `/api/v1/products/:identifier`
- **Params**: 
  - `identifier`: ID (số) hoặc Slug (chuỗi) của sản phẩm.
- **Request Payload**: N/A
- **Response Payload (Success)**:
  ```json
  {
    "data": {
      "id": 1,
      "name": "Tên sản phẩm",
      "slug": "ten-san-pham",
      "price": 2500000,
      "salePrice": 1990000,
      "imageUrl": "...",
      "galleryUrls": ["...", "..."],
      "shortDescription": "...",
      "longDescription": "...",
      "stock": 50,
      "salesCount": 15,
      "category": {
        "id": 1,
        "name": "Điện tử"
      }
    }
  }
  ```
- **Auth**: Không yêu cầu.

### API: Lấy sản phẩm nổi bật (Gợi ý)
- **Method**: `GET`
- **Route**: `/api/v1/products/featured`
- **Query**: `limit` (mặc định 8)
- **Response**: Danh sách sản phẩm nổi bật để hiển thị trong phần "Sản phẩm liên quan".

---

## 3. Xử lý Caching & Hiệu năng

### Caching Strategy (Redis)
- **Key**: `products:v1:detail:{identifier}`
- **TTL**: 600 giây (10 phút).
- **Invalidation**: Xóa cache khi sản phẩm được cập nhật (Update/Delete).

### Tối ưu hóa Database
- Đã có Index trên trường `slug` và `id` đảm bảo truy vấn cực nhanh khi tìm kiếm chi tiết sản phẩm.
