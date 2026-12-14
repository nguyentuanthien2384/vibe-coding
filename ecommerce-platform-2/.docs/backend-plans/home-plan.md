# KẾ HOẠCH KIẾN TRÚC BACKEND: TRANG CHỦ (HOME PAGE)

Dựa trên yêu cầu của file `01-home-idea.md` và tuân thủ chặt chẽ kiến trúc hệ thống (`ARCHITECTURE.md` + NestJS/Prisma/Redis).

## Trụ cột 1: Thiết kế Dữ liệu (Database Schema)

Chúng ta sử dụng Prisma ORM. Các model liên quan đến chức năng trang chủ cần có hoặc cập nhật:

**1. Bảng `Banner` (Mới)**
Lưu trữ thông tin cho Hero Banner (Khuyến mãi, Combo) hiển thị trên trang chủ.
- `id`: Int, Primary Key, Auto Increment
- `title`: String
- `subtitle`: String (Có thể Null)
- `imageUrl`: String
- `linkUrl`: String (Có thể Null)
- `position`: Enum (`HOME_HERO`) - Để sau này mở rộng thêm banner ở các vị trí khác.
- `isActive`: Boolean, Default `true`
- `createdAt`/`updatedAt`: DateTime

**2. Bảng `Category` (Cập nhật từ thiết kế gốc)**
- `id`: Int, Primary Key
- `name`: String
- `slug`: String, Unique
- `iconUrl`: String (Có thể Null) - *Design spec: "Danh mục nhỏ có icon"*
- `parentId`: Int, Foreign Key tới chính `Category` (Có thể Null)
- `isActive`: Boolean, Default `true`

**3. Bảng `Product` (Cập nhật từ thiết kế gốc)**
- `id`: Int, Primary Key
- `name`: String
- `slug`: String, Unique
- `price`: Decimal
- `salePrice`: Decimal (Có thể Null)
- `stock`: Int
- `imageUrl`: String
- `categoryId`: Int, Foreign Key tới `Category`
- `salesCount`: Int, Default `0` - *Dùng để tìm ra món bán chạy nhất cho Featured Menu*
- `isActive`: Boolean, Default `true`

## Trụ cột 2: Giao kèo API (API Contract)

**1. Lấy danh sách Banner (`GET /api/v1/home/banners`)**
- **Method & Route:** `GET /api/v1/home/banners`
- **Request Payload:** None
- **Response Payload (Success 200):**
  ```json
  {
    "data": [
      {
        "id": 1,
        "title": "Nạp Năng Lượng - Code Phê Hơn",
        "subtitle": "Combo Thức Khuya giảm giá 20% từ 22h - 2h sáng.",
        "imageUrl": "...",
        "linkUrl": "/combo-thuc-khuya",
        "position": "HOME_HERO"
      }
    ]
  }
  ```
- **Auth:** Public.

**2. Lấy danh sách Danh mục hiển thị Trang chủ (`GET /api/v1/categories/home`)**
- **Method & Route:** `GET /api/v1/categories/home`
- **Request Payload:** None. Mặc định chỉ lấy các category mức root (parentId = null) hoặc được highlight.
- **Response Payload (Success 200):**
  ```json
  {
    "data": [
      {
        "id": 1,
        "name": "Nước Uống",
        "slug": "nuoc-uong",
        "iconUrl": "..."
      }
    ]
  }
  ```
- **Auth:** Public.

**3. Lấy Danh sách Sản phẩm Nổi bật (`GET /api/v1/products/featured`)**
- **Method & Route:** `GET /api/v1/products/featured`
- **Request Payload:** Query `?limit=8` (Mặc định trang chủ yêu cầu 8 item)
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
        "stock": 50,
        "imageUrl": "..."
      }
    ]
  }
  ```
- **Auth:** Public.

**4. Thêm sản phẩm vào Giỏ hàng nhanh (`POST /api/v1/cart/items`) - Đã định nghĩa tại Core**
- *Lưu ý:* Frontend chỉ gọi API này nếu User đã login. Nếu User chưa login, Frontend tự xử lý ở LocalStorage theo `ARCHITECTURE.md`.
- **Method & Route:** `POST /api/v1/cart/items`
- **Request Payload:**
  ```json
  {
    "productId": 1,
    "quantity": 1
  }
  ```
- **Response Payload (Success 200):**
  ```json
  {
    "message": "Đã thêm vào giỏ hàng",
    "data": { ...cartSummary }
  }
  ```
- **Auth:** Require Auth (Bearer Token/Session).

## Trụ cột 3: Xử lý Bất đồng bộ & Caching (Architecture & Background Jobs)

**1. Chiến lược Caching (BẮT BUỘC SỬ DỤNG REDIS)**
Trang chủ là màn hình có Traffic cao nhất, dữ liệu ít thay đổi tĩnh, cần cache toàn bộ API GET:
- `Cache Key`: `home:banners`, `home:categories:root`, `home:products:featured`
- `TTL (Time to Live)`: 1 giờ (3600 giây).
- **Cache Invalidation:**
  - Admin sửa Banner -> Xóa key `home:banners`
  - Admin sửa Category -> Xóa key `home:categories:root`
  - Có đơn hàng thành công, cập nhật `salesCount` nhưng KHÔNG cần xóa cache ngay, cho phép số liệu featured bị delay một chút (Eventual Consistency).

**2. Background Jobs (RabbitMQ / BullMQ)**
- Mặc định danh sách Featured Products được tính dựa trên lượt bán (`salesCount`). Việc tính toán và query sắp xếp trên bảng Product có thể tốn kém nếu dữ liệu lớn.
- **Worker Đề xuất:** `UpdateFeaturedProductsJob`
  - Job này chạy ngầm định kỳ (Cron Job, VD: chuyển dữ liệu vào ban đêm 2 giờ 1 lần).
  - Nhiệm vụ: Quét lượng order trong 7 ngày gần nhất, tính toán kết quả sản phẩm bán chạy nhất hiện tại và đẩy thẳng vào cache lưu vĩnh viễn (hoặc set flag `isFeatured=true` trong DB).
  - Giúp API `GET /api/v1/products/featured` chỉ cần đẩy dữ liệu thẳng từ Redis với tốc độ O(1).
