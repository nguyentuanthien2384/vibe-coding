# BẢN THIẾT KẾ BACK-END: TÍNH NĂNG TÍCH ĐIỂM (LOYALTY POINTS)

## 1. Thiết kế Dữ liệu (Database Schema)

Sử dụng Prisma ORM kết nối cơ sở dữ liệu MySQL. Cần cập nhật các bảng hiện có và tạo thêm bảng mới.

### 1.1. Cập nhật bảng `User`
Thêm trường lưu trữ tổng điểm hiện tại của người dùng.
```prisma
model User {
  // ... existing fields
  points      Int                @default(0)
  pointHistory PointTransaction[]
}
```

### 1.2. Cập nhật bảng `Order`
Lưu lại thông số điểm tại thời điểm mua hàng để đối soát bất biến.
```prisma
model Order {
  // ... existing fields
  pointsEarned   Int     @default(0)
  pointsSpent    Int     @default(0)
  pointsDiscount Decimal @default(0) @db.Decimal(10, 2)
}
```

### 1.3. Bảng mới `PointTransaction` (Lịch sử giao dịch điểm)
```prisma
enum PointTransactionType {
  EARN       // Tích điểm từ đơn hàng
  SPEND      // Sử dụng điểm mua hàng
  REFUND     // Hoàn điểm khi hủy đơn
  ADMIN_ADJ  // Admin điều chỉnh
}

model PointTransaction {
  id          String               @id @default(uuid())
  userId      String
  orderId     String?
  type        PointTransactionType
  points      Int
  balance     Int                  // Số dư điểm sau giao dịch
  description String
  createdAt   DateTime             @default(now())

  user        User                 @relation(fields: [userId], references: [id], onDelete: Cascade)
  order       Order?               @relation(fields: [orderId], references: [id], onDelete: SetNull)

  @@index([userId])
  @@index([createdAt])
}
```

### 1.4. Bảng mới `PointsConfig` (Cấu hình hệ thống)
```prisma
model PointsConfig {
  id                 String   @id @default("system_config")
  earnRate           Decimal  @default(0.1)  @db.Decimal(5, 2)  // 10% giá trị đơn hàng
  exchangeRate       Decimal  @default(10.0) @db.Decimal(10, 2) // 1 điểm = 10đ
  maxUsagePercentage Decimal  @default(0.5)  @db.Decimal(5, 2)  // Tối đa 50% đơn hàng
  updatedAt          DateTime @updatedAt
}
```

---

## 2. Giao kèo API (API Contract)

Toàn bộ API sử dụng tiền tố `/api/v1`. Trả về định dạng JSON chuẩn.

### 2.1. Customer APIs

#### [GET] `/api/v1/points/me`
*   **Mô tả:** Lấy thông tin điểm và lịch sử giao dịch của chính User đang đăng nhập.
*   **Auth Guard:** `CUSTOMER`
*   **Response (200 OK):**
    ```json
    {
      "status": "success",
      "data": {
        "currentPoints": 5000,
        "balanceInCurrency": 50000,
        "exchangeRate": 10,
        "history": [
          {
            "id": "tx-123",
            "type": "EARN",
            "points": 500,
            "balance": 5000,
            "description": "Tích điểm đơn hàng #ORD-998",
            "createdAt": "2026-04-26T09:00:00Z"
          }
        ]
      }
    }
    ```

#### [POST] `/api/v1/checkout` (Cập nhật API hiện có)
*   **Mô tả:** Cho phép gửi thêm thông tin dùng điểm khi tạo đơn.
*   **Auth Guard:** `CUSTOMER`
*   **Payload Update:**
    ```json
    {
      "items": [{ "productId": "p-1", "quantity": 2 }],
      "shippingMethodId": "ship-1",
      "usePoints": true,
      "pointsToUse": 1000
    }
    ```
*   **Xử lý logic tại Service:**
    1. Validate số điểm yêu cầu dùng `pointsToUse` <= `User.points`.
    2. Tính toán giá trị quy đổi: `discountAmount = pointsToUse * config.exchangeRate`.
    3. Validate `discountAmount` không vượt quá `Total * config.maxUsagePercentage`.
    4. Trừ điểm tạm thời của User ngay khi tạo đơn PENDING.

---

### 2.2. Admin APIs

#### [GET] `/api/v1/admin/points/config`
*   **Auth Guard:** `ADMIN`

#### [PUT] `/api/v1/admin/points/config`
*   **Auth Guard:** `ADMIN`
*   **Payload:**
    ```json
    {
      "earnRate": 0.1,
      "exchangeRate": 10,
      "maxUsagePercentage": 0.5
    }
    ```

---

## 3. Caching & Background Jobs

### 3.1. Caching (Redis)
*   Cache `PointsConfig` trên Redis với key `points:config` để tránh truy vấn DB liên tục trong luồng Checkout.
*   Xóa/Cập nhật cache (Cache Invalidation) ngay khi Admin gọi API cập nhật cấu hình.

### 3.2. Background Worker (Message Queue)
*   **Tác vụ Tích điểm:** Khi nhận được Webhook thanh toán thành công -> Đẩy job `calculate-and-earn-points` vào Queue.
    *   Logic: `pointsEarned = Order.totalAmount * config.earnRate / config.exchangeRate`.
    *   Cập nhật `User.points` và tạo bản ghi `PointTransaction`.
*   **Tác vụ Hoàn điểm:** Khi đơn hàng bị hủy -> Đẩy job `refund-points`. Hoàn trả lại `pointsSpent` cho người dùng.
