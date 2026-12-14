# KẾ HOẠCH KIẾN TRÚC BACK-END: QUẢN LÝ ĐƠN HÀNG

## 1. THIẾT KẾ DỮ LIỆU (DATABASE SCHEMA)

Sử dụng Prisma ORM với cơ sở dữ liệu MySQL. Thiết kế đảm bảo tính bất biến (immutability) cho dữ liệu lịch sử đơn hàng.

### 1.1. Bảng `Order` (Đơn hàng)
Lưu trữ thông tin tổng quát của đơn hàng.

| Trường | Kiểu dữ liệu | Mô tả | Ràng buộc |
| :--- | :--- | :--- | :--- |
| `id` | `String` | Mã đơn hàng (VD: ORD-123456) | `PK`, `Unique` |
| `userId` | `String` | ID khách hàng đặt hàng | `FK` -> `User.id` |
| `totalAmount` | `Decimal` | Tổng số tiền cuối cùng (sau giảm giá, phí ship) | `NotNull` |
| `subTotal` | `Decimal` | Tổng tiền sản phẩm (chưa phí ship, giảm giá) | `NotNull` |
| `shippingFee` | `Decimal` | Phí vận chuyển | `Default: 0` |
| `discountAmount`| `Decimal` | Số tiền được giảm giá | `Default: 0` |
| `status` | `Enum` | Trạng thái đơn hàng | `OrderStatus`, `Default: PENDING` |
| `paymentStatus` | `Enum` | Trạng thái thanh toán | `PaymentStatus`, `Default: UNPAID` |
| `paymentMethod` | `String` | Phương thức thanh toán (COD, Stripe, VNPay...) | `NotNull` |
| `shippingAddress`| `Text` | Địa chỉ giao hàng chi tiết (Snapshot) | `NotNull` |
| `shippingMethod` | `String` | Đơn vị vận chuyển (Giao hàng tiết kiệm, Ninja Van...) | `NotNull` |
| `trackingNumber` | `String` | Mã vận đơn từ đơn vị vận chuyển | `Nullable` |
| `note` | `Text` | Ghi chú từ khách hàng | `Nullable` |
| `createdAt` | `DateTime` | Thời gian tạo đơn | `Default: now()` |
| `updatedAt` | `DateTime` | Thời gian cập nhật cuối | `UpdatedAt` |

### 1.2. Bảng `OrderItem` (Chi tiết sản phẩm trong đơn)
Lưu trữ snapshot thông tin sản phẩm tại thời điểm đặt hàng.

| Trường | Kiểu dữ liệu | Mô tả | Ràng buộc |
| :--- | :--- | :--- | :--- |
| `id` | `String` | ID tự tăng | `PK` |
| `orderId` | `String` | ID đơn hàng | `FK` -> `Order.id`, `OnDelete: Cascade` |
| `productId` | `String` | ID sản phẩm gốc | `FK` -> `Product.id`, `OnDelete: SetNull` |
| `productName` | `String` | Tên sản phẩm tại thời điểm mua | `NotNull` |
| `productImage` | `String` | Ảnh sản phẩm tại thời điểm mua | `NotNull` |
| `unitPrice` | `Decimal` | Giá sản phẩm tại thời điểm mua | `NotNull` |
| `quantity` | `Int` | Số lượng mua | `NotNull` |
| `totalPrice` | `Decimal` | `unitPrice * quantity` | `NotNull` |

### 1.3. Bảng `OrderStatusHistory` (Lịch sử hành trình)
Lưu trữ các mốc thời gian chuyển trạng thái để hiển thị Timeline.

| Trường | Kiểu dữ liệu | Mô tả | Ràng buộc |
| :--- | :--- | :--- | :--- |
| `id` | `String` | ID tự tăng | `PK` |
| `orderId` | `String` | ID đơn hàng | `FK` -> `Order.id` |
| `status` | `Enum` | Trạng thái được chuyển tới | `OrderStatus` |
| `description` | `String` | Mô tả chi tiết hành động (VD: Admin đã xác nhận) | `NotNull` |
| `createdAt` | `DateTime` | Thời gian ghi nhận | `Default: now()` |

---

## 2. GIAO KÈO API (API CONTRACT)

Tất cả API sử dụng Prefix `/api/v1/orders`. Các API quản trị yêu cầu quyền `ADMIN` hoặc `STAFF`.

### 2.1. Lấy danh sách đơn hàng (Admin)
- **Method**: `GET`
- **Route**: `/`
- **Query Params**:
  - `page`, `limit`: Phân trang.
  - `search`: Theo mã đơn, tên hoặc email khách hàng.
  - `status`: Lọc theo trạng thái đơn hàng.
  - `paymentStatus`: Lọc theo trạng thái thanh toán.
  - `startDate`, `endDate`: Lọc theo khoảng thời gian.
- **Response**: Danh sách đơn hàng kèm metadata phân trang.

### 2.2. Lấy chi tiết đơn hàng (Admin & Chủ đơn)
- **Method**: `GET`
- **Route**: `/:id`
- **Logic**:
  - Nếu là `CUSTOMER`, chỉ được lấy đơn hàng của chính mình (`userId` khớp).
  - Trả về đầy đủ thông tin `Order`, `OrderItem` và `OrderStatusHistory`.

### 2.3. Cập nhật trạng thái đơn hàng
- **Method**: `PATCH`
- **Route**: `/:id/status`
- **Request Body**: `{ status: OrderStatus, note?: string }`
- **Logic**:
  - Kiểm tra tính hợp lệ của luồng chuyển đổi (VD: Đơn đã `CANCELLED` không được chuyển sang `PROCESSING`).
  - Ghi log vào bảng `OrderStatusHistory`.
  - Nếu chuyển sang `SHIPPING`, yêu cầu cung cấp `trackingNumber` (nếu có).

### 2.4. Cập nhật trạng thái thanh toán
- **Method**: `PATCH`
- **Route**: `/:id/payment-status`
- **Request Body**: `{ status: PaymentStatus }`
- **Logic**: Cập nhật trực tiếp `paymentStatus`. Thường dùng cho các đơn hàng COD sau khi ship báo đã thu tiền.

### 2.5. Thống kê đơn hàng (Dashboard Stats)
- **Method**: `GET`
- **Route**: `/stats`
- **Response**: Tổng doanh thu, số đơn mới trong ngày, tỉ lệ hoàn đơn... (Sử dụng Cache Redis).

---

## 3. XỬ LÝ LOGIC & HIỆU NĂNG (BACKEND LOGIC)

### 3.1. Tính toán tiền tệ (Pricing Strategy)
- **Quy tắc**: TUYỆT ĐỐI không sử dụng giá tiền gửi từ Frontend.
- **Thực thi**: Khi tạo đơn, Backend lấy `productId` -> Truy vấn DB lấy `salePrice` -> Nhân với `quantity` -> Cộng phí ship và trừ khuyến mãi (Voucher) được lưu trong DB.

### 3.2. Quản lý Tồn kho (Inventory Consistency)
- **Cơ chế**: Sử dụng Database Transaction khi tạo đơn hoặc hủy đơn.
- **Hành động**:
  - Khi đơn hàng được tạo (PENDING/CONFIRMED): Trừ `stock` của Product.
  - Nếu khách hàng hủy đơn (`CANCELLED`): Hoàn trả lại `stock`.

### 3.3. Xử lý Bất đồng bộ (Background Jobs)
Sử dụng **RabbitMQ** hoặc **BullMQ** (Redis) cho các tác vụ:
- **Gửi Email**: Gửi email xác nhận đơn hàng, thông báo khi trạng thái chuyển sang `SHIPPING` hoặc `DELIVERED`.
- **Đẩy thông báo (Push Notification)**: Thông báo qua App/Web cho khách hàng.
- **Tính toán báo cáo (Reporting)**: Cập nhật các chỉ số báo cáo tổng hợp định kỳ 30 phút/lần vào Redis để API `/stats` đạt hiệu năng cao nhất.

### 3.4. Caching
- Lưu kết quả API `/stats` vào Redis với TTL 15-30 phút.
- Xóa Cache liên quan khi có đơn hàng mới được tạo hoặc thay đổi trạng thái quan trọng.
