# BACKEND PLAN: HỆ THỐNG GIỎ HÀNG (CART SYSTEM)

## 1. PHÂN TÍCH NGHIỆP VỤ (Business Analysis)
- **Mục tiêu**: Quản lý giỏ hàng cho người dùng đã đăng nhập, cho phép thêm, sửa, xóa sản phẩm và tính toán tổng tiền thời gian thực.
- **Đối tượng**: `CUSTOMER` (Khách hàng đã đăng nhập).
- **Ràng buộc quan trọng**:
  - Không cho phép thêm sản phẩm nếu `stock === 0`.
  - Giới hạn số lượng mua không vượt quá `stock` hiện có.
  - Tính toán giá dựa trên `salePrice` (nếu có) hoặc `price`.

## 2. THIẾT KẾ DỮ LIỆU (Database Schema)

### Bảng `carts`
Lưu trữ thông tin giỏ hàng của người dùng. Mỗi người dùng chỉ có 1 giỏ hàng hoạt động.

| Field | Type | Constraint | Description |
| :--- | :--- | :--- | :--- |
| `id` | `Int` | `PK, Autoincrement` | ID duy nhất |
| `userId` | `Int` | `Unique, FK(users.id)` | Chủ sở hữu giỏ hàng |
| `createdAt` | `DateTime` | `default(now())` | Thời điểm tạo |
| `updatedAt` | `DateTime` | `updatedAt` | Thời điểm cập nhật |

### Bảng `cart_items`
Chi tiết các sản phẩm trong giỏ hàng.

| Field | Type | Constraint | Description |
| :--- | :--- | :--- | :--- |
| `id` | `Int` | `PK, Autoincrement` | ID duy nhất |
| `cartId` | `Int` | `FK(carts.id), Cascade Delete` | Thuộc giỏ hàng nào |
| `productId` | `Int` | `FK(products.id)` | Sản phẩm nào |
| `quantity` | `Int` | `Default(1), Min(1)` | Số lượng đặt |
| `createdAt` | `DateTime` | `default(now())` | Thời điểm thêm vào |
| `updatedAt` | `DateTime` | `updatedAt` | Thời điểm cập nhật |

**Chỉ mục (Indexing):**
- Index trên `userId` trong bảng `carts` để truy vấn nhanh giỏ hàng của user.
- Index trên `cartId` trong bảng `cart_items`.
- Unique constraint trên cặp `(cartId, productId)` để tránh trùng lặp sản phẩm trong cùng một giỏ.

## 3. GIAO KÈO API (API Contract)

### 3.1. Lấy thông tin giỏ hàng
- **Route**: `GET /api/v1/cart`
- **Auth**: `Required (Role: CUSTOMER)`
- **Response Success (200)**:
  ```json
  {
    "id": 1,
    "items": [
      {
        "id": 10,
        "productId": 5,
        "name": "iPhone 15 Pro",
        "imageUrl": "...",
        "price": 1000.00,
        "salePrice": 950.00,
        "quantity": 2,
        "subtotal": 1900.00,
        "stock": 10
      }
    ],
    "totalItems": 2,
    "totalAmount": 1900.00,
    "shippingFee": 0
  }
  ```

### 3.2. Thêm sản phẩm vào giỏ
- **Route**: `POST /api/v1/cart/items`
- **Auth**: `Required`
- **Payload (DTO)**:
  ```json
  {
    "productId": 5,
    "quantity": 1
  }
  ```
- **Xử lý**: 
  - Kiểm tra `stock` của sản phẩm.
  - Nếu sản phẩm đã có trong giỏ, cộng dồn `quantity`.
  - Nếu chưa có, tạo mới `cart_item`.

### 3.3. Cập nhật số lượng
- **Route**: `PATCH /api/v1/cart/items/:itemId`
- **Auth**: `Required`
- **Payload (DTO)**:
  ```json
  {
    "quantity": 5
  }
  ```

### 3.4. Xóa sản phẩm khỏi giỏ
- **Route**: `DELETE /api/v1/cart/items/:itemId`
- **Auth**: `Required`

### 3.5. Làm trống giỏ hàng
- **Route**: `DELETE /api/v1/cart`
- **Auth**: `Required`

## 4. KIẾN TRÚC & TỐI ƯU (Architecture & Caching)

### 4.1. Chiến lược Caching (Redis)
- **Cache Key**: `cart:{userId}`
- **Luồng xử lý**:
  - Khi `GET /cart`: Kiểm tra Redis trước. Nếu có, trả về ngay. Nếu không, query DB và set cache (TTL: 24h).
  - Khi có bất kỳ thay đổi nào (Add/Update/Delete): **Xóa cache** `cart:{userId}` để đảm bảo dữ liệu nhất quán.

### 4.2. Xử lý tính toán (Pricing Engine)
- Toàn bộ việc tính `subtotal` và `totalAmount` phải thực hiện ở Backend.
- Luôn lấy giá mới nhất từ bảng `products` mỗi khi trả về giỏ hàng (để cập nhật nếu có thay đổi giá/khuyến mãi).

### 4.3. Inventory Guard
- Trước khi thực hiện `POST` hoặc `PATCH` số lượng, hệ thống phải thực hiện query bảng `products` để check `stock`.
- Nếu `request.quantity > product.stock`, trả về lỗi `400 Bad Request` kèm message "Số lượng vượt quá tồn kho".

---
✅ Đã hoàn tất bản quy hoạch Back-end tại file cart-plan.md. Sẵn sàng cho Antigravity thi công API.
