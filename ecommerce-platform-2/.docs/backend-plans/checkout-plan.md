# Quy hoạch Back-end: Trang Thanh Toán (Checkout)

## 1. THIẾT KẾ DỮ LIỆU (DATABASE SCHEMA)

Cần bổ sung các bảng sau vào `schema.prisma` để quản lý đơn hàng và các thành phần liên quan.

### 1.1. Bảng Order (Đơn hàng)
Lưu trữ thông tin tổng quát của một giao dịch.

| Trường | Kiểu dữ liệu | Mô tả |
| :--- | :--- | :--- |
| `id` | `Int` | PK, Autoincrement |
| `orderCode` | `String` | Mã đơn hàng hiển thị (VD: TB-123456), Unique, Index |
| `userId` | `Int?` | FK -> User (Null nếu cho phép guest checkout) |
| `fullName` | `String` | Họ tên người nhận (Snapshot) |
| `email` | `String` | Email người nhận (Snapshot) |
| `phone` | `String` | Số điện thoại (Snapshot) |
| `address` | `String` | Địa chỉ giao hàng (Snapshot) |
| `shippingMethodId` | `Int` | FK -> ShippingMethod |
| `shippingFee` | `Decimal` | Phí vận chuyển tại thời điểm đặt hàng |
| `couponId` | `Int?` | FK -> Coupon |
| `discountAmount` | `Decimal` | Số tiền được giảm |
| `subtotal` | `Decimal` | Tổng tiền hàng (chưa ship, chưa giảm) |
| `totalAmount` | `Decimal` | Tổng tiền cuối cùng khách phải trả |
| `paymentMethod` | `Enum` | `COD`, `QR_CODE` |
| `paymentStatus` | `Enum` | `PENDING`, `PAID`, `FAILED`, `REFUNDED` |
| `orderStatus` | `Enum` | `PENDING`, `CONFIRMED`, `SHIPPING`, `DELIVERED`, `CANCELLED` |
| `notes` | `Text?` | Ghi chú từ khách hàng |
| `createdAt` | `DateTime` | Thời gian tạo đơn |

### 1.2. Bảng OrderItem (Chi tiết đơn hàng)
Lưu trữ snapshot thông tin sản phẩm tại thời điểm mua.

| Trường | Kiểu dữ liệu | Mô tả |
| :--- | :--- | :--- |
| `id` | `Int` | PK |
| `orderId` | `Int` | FK -> Order |
| `productId` | `Int` | FK -> Product |
| `productName` | `String` | Tên sản phẩm (Snapshot) |
| `price` | `Decimal` | Giá bán tại thời điểm mua (Snapshot) |
| `quantity` | `Int` | Số lượng mua |

### 1.3. Bảng ShippingMethod (Phương thức vận chuyển)
| Trường | Kiểu dữ liệu | Mô tả |
| :--- | :--- | :--- |
| `id` | `Int` | PK |
| `name` | `String` | Tên phương thức (VD: Giao hàng nhanh) |
| `price` | `Decimal` | Phí vận chuyển |
| `estimatedDays` | `String` | Thời gian dự kiến (VD: 2-3 ngày) |
| `isActive` | `Boolean` | Trạng thái hoạt động |

### 1.4. Bảng Coupon (Mã giảm giá)
| Trường | Kiểu dữ liệu | Mô tả |
| :--- | :--- | :--- |
| `id` | `Int` | PK |
| `code` | `String` | Mã (VD: GIAM20), Unique |
| `type` | `Enum` | `FIXED` (số tiền cụ thể), `PERCENTAGE` (%) |
| `value` | `Decimal` | Giá trị giảm |
| `minOrderAmount` | `Decimal?` | Giá trị đơn tối thiểu để áp dụng |
| `maxDiscount` | `Decimal?` | Giảm tối đa (nếu dùng %) |
| `startDate` | `DateTime` | Ngày bắt đầu |
| `endDate` | `DateTime` | Ngày hết hạn |
| `usageLimit` | `Int` | Tổng lượt dùng tối đa |
| `usedCount` | `Int` | Số lượt đã dùng |

---

## 2. GIAO KÈO API (API CONTRACT)

### 2.1. Lấy danh sách phương thức vận chuyển
- **Method**: `GET`
- **Route**: `/api/v1/shipping-methods`
- **Auth**: Không
- **Response**: `ShippingMethod[]`

### 2.2. Kiểm tra mã giảm giá
- **Method**: `POST`
- **Route**: `/api/v1/coupons/validate`
- **Payload**:
  ```json
  {
    "code": "GIAM20",
    "orderAmount": 1500000
  }
  ```
- **Response**:
  - `200`: `{ "isValid": true, "discountAmount": 50000, "type": "FIXED" }`
  - `400`: `{ "isValid": false, "message": "Mã đã hết hạn hoặc không đủ điều kiện" }`

### 2.3. Tạo đơn hàng (Checkout)
- **Method**: `POST`
- **Route**: `/api/v1/orders`
- **Auth**: Khuyến khích (nếu guest checkout thì payload cần đủ thông tin)
- **Payload**:
  ```json
  {
    "customerInfo": {
      "fullName": "Nguyen Van A",
      "email": "a@example.com",
      "phone": "0901234567",
      "address": "123 Street, District 1"
    },
    "items": [{ "productId": 1, "quantity": 2 }],
    "shippingMethodId": 1,
    "couponCode": "GIAM20",
    "paymentMethod": "QR_CODE",
    "notes": "Giao giờ hành chính"
  }
  ```
- **Logic Backend**:
  1. Validate stock cho từng `productId`.
  2. Tính toán lại Subtotal từ DB (Không tin số tiền từ client).
  3. Validate Coupon và Shipping Fee.
  4. Tạo bản ghi `Order` và `OrderItem` trong một **Database Transaction**.
  5. Trừ `stock` sản phẩm (Nếu chọn chính sách trừ ngay khi tạo đơn).
  6. Xóa giỏ hàng của User.
  7. Nếu chọn `QR_CODE`, sinh mã QR thanh toán (Tích hợp PayOS/VietQR).
- **Response**:
  - `201`: `{ "orderId": 101, "orderCode": "TB-888", "paymentUrl": "..." }`

---

## 3. XỬ LÝ BẤT ĐỒNG BỘ & CACHING

### 3.1. Caching (Redis)
- Cache danh sách `ShippingMethod` vì dữ liệu này ít thay đổi.
- Sử dụng Redis để làm **Distributed Lock** khi thực hiện trừ kho (Stock) để tránh lỗi Over-selling khi có nhiều người cùng mua một sản phẩm vào cùng một thời điểm.

### 3.2. Background Jobs (BullMQ/RabbitMQ)
- **Gửi Email**: Sau khi tạo đơn thành công, đẩy tác vụ gửi Email xác nhận vào Queue. Không gửi trực tiếp trong request để tránh treo API.
- **Tự động hủy đơn**: Đẩy một job delay 30-60 phút. Nếu sau thời gian này đơn hàng `QR_CODE` vẫn ở trạng thái `PENDING` (chưa thanh toán), hệ thống tự động chuyển sang `CANCELLED` và hoàn lại `stock`.

---

## 4. BẢO MẬT (SECURITY)
- **Rate Limiting**: Giới hạn tối đa 5 lần tạo đơn/phút cho mỗi IP/User để chống spam.
- **Idempotency Key**: Frontend gửi kèm một unique key cho mỗi yêu cầu đặt hàng. Nếu server nhận được 2 yêu cầu cùng key trong thời gian ngắn, nó sẽ trả về kết quả cũ thay vì tạo đơn mới.
