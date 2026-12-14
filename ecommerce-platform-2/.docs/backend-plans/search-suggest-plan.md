# BACKEND PLAN: SEARCH SUGGEST MODULE

## 1. TỔNG QUAN (OVERVIEW)
Module này cung cấp tính năng tìm kiếm gợi ý (Auto-complete/Quick Search) cho người dùng ngay khi họ đang gõ vào ô tìm kiếm. Mục tiêu là tốc độ cực nhanh và trả về kết quả chính xác nhất.

---

## 2. THIẾT KẾ DỮ LIỆU (DATABASE SCHEMA)

Sử dụng bảng `Product` đã có sẵn. Không tạo bảng mới.

### Tối ưu hóa truy vấn (Indexing):
Để đảm bảo tốc độ tìm kiếm nhanh (Search Suggest), cần bổ sung Index cho cột `name` của bảng `Product`.

- **SQL Command:**
```sql
ALTER TABLE `Product` ADD FULLTEXT INDEX `idx_product_name_fulltext` (`name`);
```
*Lưu ý: Nếu sử dụng Prisma, việc đánh Index Fulltext sẽ được cấu hình trong schema.prisma.*

---

## 3. GIAO KÈO API (API CONTRACT)

### **API: Lấy danh sách gợi ý sản phẩm**
- **Method:** `GET`
- **Route:** `/api/v1/products/search-suggest`
- **Auth:** Không yêu cầu (Public API).

#### **Request Payload (Query Params):**
| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `q` | `string` | Yes | Chuỗi ký tự người dùng nhập vào. |
| `limit` | `number` | No | Số lượng kết quả trả về (Mặc định: 5). |

#### **Response Payload (Success - 200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid-string",
      "name": "Khô Gà Lá Chanh Xé Cay",
      "price": 45000,
      "salePrice": 39000,
      "imageUrl": "https://...",
      "categoryName": "Đồ ăn vặt"
    }
  ]
}
```

#### **Response Payload (Error - 400 Bad Request):**
```json
{
  "success": false,
  "message": "Query string 'q' is required"
}
```

---

## 4. KIẾN TRÚC & CACHING (ARCHITECTURE & CACHING)

### **Luồng xử lý (Flow):**
1. **Controller**: Tiếp nhận request, validate query `q`.
2. **Service**:
   - Kiểm tra trong **Redis Cache** với key `search_suggest:{q}`.
   - Nếu có (Cache Hit): Trả về kết quả ngay lập tức.
   - Nếu không (Cache Miss):
     - Truy vấn database bằng Prisma dùng `contains` hoặc `search` (Full-text).
     - Map dữ liệu sang DTO.
     - Lưu kết quả vào Redis với TTL (Time-to-live) là 5 - 10 phút.
     - Trả về kết quả cho Controller.

### **Chi tiết Caching:**
- **Redis Key:** `search_suggest:${query.toLowerCase().trim()}`
- **TTL:** 600 giây (10 phút).
- **Cơ chế Invalidation**: Khi một sản phẩm được cập nhật (`updateProduct`) hoặc xóa (`deleteProduct`), chúng ta có thể xóa các cache liên quan hoặc đợi TTL hết hạn (do search suggest không yêu cầu dữ liệu thời gian thực tuyệt đối).

---

## 5. THI CÔNG (IMPLEMENTATION STEPS)
1. Cập nhật `schema.prisma` để thêm Full-text index (nếu MySQL version hỗ trợ và Prisma version phù hợp).
2. Tạo `ProductsSearchController` hoặc thêm method vào `ProductsController`.
3. Viết Service logic xử lý truy vấn và tích hợp `RedisService` (đã có sẵn trong dự án).
4. Viết Unit Test cho Service để đảm bảo lọc đúng sản phẩm.
