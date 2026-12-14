# KẾ HOẠCH KIẾN TRÚC BACKEND: TRANG DANH SÁCH SẢN PHẨM (PRODUCT LIST PAGE)

Dựa trên yêu cầu của file `03-product-list-idea.md` và tuân thủ kiến trúc hệ thống tổng thể.

## Trụ cột 1: Thiết kế Dữ liệu (Database Schema)

Chúng ta sẽ sử dụng và cập nhật các mô hình Database đang có trong hệ thống bằng Prisma:

**1. Bảng `Product` (Bổ sung Index để tìm kiếm & lọc nhanh)**
Trang danh sách sẽ thực hiện rất nhiều thao tác lọc (Filter) và sắp xếp (Sort). Do đó việc đánh Index (Chỉ mục) trên các trường là **BẮT BUỘC**.
- `id`: Int, PK
- `name`: String
- `slug`: String, Unique
- `price`: Decimal -> *Cần Index cho bộ lọc Min/Max Price và Sort theo giá.*
- `salePrice`: Decimal (Có thể Null)
- `stock`: Int
- `categoryId`: Int, FK tới `Category` -> *Cần Index để lọc theo danh mục.*
- `isFeatured`: Boolean, Default `false` -> *Cần Index để Sort theo độ nổi bật.*
- `salesCount`: Int, Default `0`
- `createdAt`/`updatedAt`: DateTime -> *Cần Index cho Sort giảm dần theo thời gian.*
- `isActive`: Boolean, Default `true`

**2. Bảng `Banner` (Tái sử dụng từ Home Plan)**
Thể hiện banner lớn trên cùng của trang danh sách.
- `position`: Cập nhật thêm Enum `PRODUCT_LIST_TOP` để lấy đúng banner cho trang này.

**3. Bảng `Category` (Tái sử dụng)**
Sử dụng làm bộ lọc bên Left Sidebar.

## Trụ cột 2: Giao kèo API (API Contract)

**1. Lấy danh sách Sản phẩm có phân trang và bộ lọc (`GET /api/v1/products`)**
- Đây là API quan trọng nhất của màn hình, hỗ trợ toàn bộ nghiệp vụ Lọc, Sắp xếp và Phân trang.
- **Method & Route:** `GET /api/v1/products`
- **Request Parameters (Query):**
  - `page`: Int (Mặc định 1)
  - `limit`: Int (Mặc định 12 - chia 4 cột vửa đủ 3 hàng)
  - `categoryId`: Int (Optional - để lọc theo danh mục)
  - `minPrice`: Decimal (Optional - lọc khoảng giá)
  - `maxPrice`: Decimal (Optional - lọc khoảng giá)
  - `search`: String (Optional - tìm kiếm qua tên sản phẩm)
  - `sortBy`: Enum (`createdAt` | `price` | `featured`) (Mặc định `createdAt`)
  - `sortOrder`: Enum (`asc` | `desc`) (Mặc định `desc`)
- **Response Payload (Success 200):**
  ```json
  {
    "data": [
      {
        "id": 1,
        "name": "Khô Gà Lá Chanh Xé Cay",
        "slug": "kho-ga-la-chanh-xe-cay",
        "price": 45000,
        "salePrice": null,
        "imageUrl": "...",
        "stock": 50
      }
      // ... 11 items khác
    ],
    "meta": {
      "currentPage": 1,
      "itemsPerPage": 12,
      "totalItems": 150,
      "totalPages": 13
    }
  }
  ```
- **Auth:** Public.

**2. Lấy danh sách Banner cho trang Product List (`GET /api/v1/banners`)**
- **Method & Route:** `GET /api/v1/banners?position=PRODUCT_LIST_TOP`
- **Response Payload (Success 200):** Trả về mảng chứa cấu trúc Banner.
- **Auth:** Public.

**3. Lấy cây Danh mục cho Bộ lọc (`GET /api/v1/categories`)**
- **Method & Route:** `GET /api/v1/categories`
- Yêu cầu trả về toàn bộ category con, cháu (Nested) để frontend render cây Category ở Sidebar.
- **Auth:** Public.

## Trụ cột 3: Xử lý Bất đồng bộ & Caching (Architecture & Background Jobs)

**1. Chiến lược Caching (Redis)**
- Do URL `GET /api/v1/products` có quá nhiều tổ hợp filters (`categoryId`, `sort`, `price`...), việc Cache toàn bộ là bất khả thi và sẽ làm tràn bộ nhớ Redis (Cache Explosion).
- **Chiến lược tối ưu:**
  - **KHÔNG CACHE** API `/api/v1/products` nếu có query params (ví dụ: filter theo giá). Truy vấn DB (nhờ các Index đã tạo ở Trụ cột 1) đủ sức phản hồi dưới 100ms.
  - **CÓ CACHE** URL mặc định (khi không có params đặc biệt): `GET /api/v1/products?page=1&limit=12&sortBy=createdAt&sortOrder=desc` với TTL = `5 phút`. Vì 80% user sẽ vào URL mặc định này khi click từ trang chủ.
  - **CACHE** tuyệt đối API Banner (`GET /api/v1/banners?position=PRODUCT_LIST_TOP`) và API Categories (`GET /api/v1/categories`).

**2. Background Jobs (RabbitMQ)**
- Không có tác vụ heavy (Nặng) trong luồng lấy danh sách (Read-only flow).
- Backend chỉ cần đảm bảo MySQL Query tối ưu (EXPLAIN Query). Các thao tác thêm sửa xóa Product từ trang Admin mới liên quan tới Job (Ví dụ: Job scale image, clear cache). Do đó, API này hoàn toàn chạy đồng bộ (Synchronously).
