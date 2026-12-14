# KẾ HOẠCH KIẾN TRÚC FRONTEND: QUẢN LÝ ĐƠN HÀNG

## 1. PHÂN RÃ COMPONENT (COMPONENT TREE)

### 1.1. Trang Danh sách Đơn hàng (`/orders`)
- `OrderListPage` [SMART]
  - `DashboardLayout` (Master Layout)
    - `OrderHeader` [DUMB]
      - `PageTitle` ("Quản lý đơn hàng")
      - `Button` ("Tạo đơn hàng thủ công") -> Điều hướng sang `/orders/new` (nếu cần)
    - `OrderContentContainer` [DUMB]
      - `OrderFilterBar` [SMART]
        - `SearchInput` (Tìm kiếm theo mã đơn hàng hoặc tên khách hàng)
        - `StatusSelect` (Lọc theo trạng thái đơn hàng: Chờ xác nhận, Đang xử lý, Đang giao, Đã giao, Đã hủy)
        - `PaymentStatusSelect` (Lọc theo trạng thái thanh toán: Chưa thanh toán, Đã thanh toán, Hoàn tiền)
        - `DateRangePicker` (Lọc theo thời gian đặt hàng)
      - `OrderTable` [SMART]
        - `TableHeader` (Mã đơn, Khách hàng, Tổng tiền, Thời gian, Thanh toán, Trạng thái, Thao tác)
        - `TableBody`
          - `OrderRow` [DUMB]
            - `OrderId` (Clickable -> `/orders/[id]`)
            - `CustomerInfo` (Tên + Email mờ bên dưới)
            - `AmountDisplay` (Formatted Currency)
            - `TimeDisplay` (Format: DD/MM/YYYY HH:mm)
            - `PaymentStatusBadge` (Chưa thanh toán/Đã thanh toán/Hoàn tiền)
            - `OrderStatusBadge` (Badge với màu sắc tương ứng trạng thái)
            - `OrderActions` [SMART]
              - `ButtonIcon` (View Detail -> `/orders/[id]`)
              - `ButtonIcon` (Quick Update Status -> Dropdown/Popover)
      - `Pagination` [SMART]

### 1.2. Trang Chi tiết Đơn hàng (`/orders/[id]`)
- `OrderDetailPage` [SMART]
  - `DashboardLayout`
    - `DetailHeader`
      - `BackButton` (Quay lại danh sách)
      - `HeaderTitle` (Mã đơn hàng: #ORD-XXXXX)
      - `ActionButtons`
        - `PrintButton` (In hóa đơn)
        - `StatusUpdateDropdown` (Cập nhật trạng thái nhanh)
    - `OrderDetailGrid` (Grid 3 columns hoặc 2/1 layout)
      - **Main Column (Left - 2/3)**
        - `OrderJourneyTimeline` [SMART] (Hiển thị các bước: Đặt hàng -> Xác nhận -> Đang xử lý -> Đang giao -> Hoàn thành)
        - `OrderItemList` [DUMB]
          - `TableHeader` (Sản phẩm, Đơn giá, Số lượng, Thành tiền)
          - `OrderItemRow` (Ảnh, Tên, Giá, Qty, Total)
        - `OrderSummaryCard` [DUMB] (Tóm tắt tài chính)
          - `SummaryLine` (Tạm tính)
          - `SummaryLine` (Phí vận chuyển)
          - `SummaryLine` (Giảm giá)
          - `SummaryLine` (Tổng cộng - Font Bold/Large)
      - **Side Column (Right - 1/3)**
        - `CustomerCard` [DUMB] (Thông tin khách hàng: Tên, Email, Số điện thoại)
        - `ShippingCard` [DUMB] (Địa chỉ nhận hàng, Đơn vị vận chuyển, Mã vận đơn)
        - `PaymentCard` [DUMB] (Phương thức thanh toán, Trạng thái, Mã giao dịch)

## 2. QUẢN LÝ TRẠNG THÁI (STATE MANAGEMENT)

- **`orders`** (Danh sách đơn hàng): TanStack Query (`useQuery`).
- **`orderDetail`** (Chi tiết đơn hàng cụ thể): TanStack Query (`useQuery` theo `id`).
- **`filters`**: Sync với URL Search Params (status, paymentStatus, search, dateRange).
- **`statusMutation`**: TanStack Query (`useMutation`) để cập nhật trạng thái đơn hàng.

## 3. CẤU TRÚC DỮ LIỆU (DATA INTERFACES)

```typescript
export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  PROCESSING = 'PROCESSING',
  SHIPPING = 'SHIPPING',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
  RETURNED = 'RETURNED'
}

export enum PaymentStatus {
  UNPAID = 'UNPAID',
  PAID = 'PAID',
  REFUNDED = 'REFUNDED'
}

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  productImage: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Order {
  id: string; // Order Code
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  totalAmount: number;
  subTotal: number;
  shippingFee: number;
  discountAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  shippingAddress: string;
  shippingMethod: string;
  trackingNumber?: string;
  items: OrderItem[];
  timeline: {
    status: OrderStatus;
    description: string;
    createdAt: string;
  }[];
  createdAt: string;
}
```

## 4. CHIẾN LƯỢC UI/UX (Premium Standards)

- **Journey Tracking:** Sử dụng một Stepper component hiện đại, có animation mượt mà khi chuyển trạng thái. Mỗi bước hiển thị thời gian thực hiện.
- **Status Badges:** Sử dụng các tông màu chuyên nghiệp:
  - `PENDING`: Orange/Yellow
  - `SHIPPING`: Blue
  - `DELIVERED`: Green
  - `CANCELLED`: Red
- **Quick Actions:** Cho phép cập nhật trạng thái ngay tại bảng danh sách mà không cần vào trang chi tiết (tiết kiệm thời gian cho admin).
- **Responsive Table:** Trên mobile, chuyển bảng thành dạng Cards để dễ theo dõi.
- **Loading Strategy:** Sử dụng Skeleton screens cho toàn bộ trang chi tiết để mang lại cảm giác "tải siêu nhanh".

## 5. API ENDPOINTS (Dự kiến)

- `GET /api/orders`: Lấy danh sách đơn hàng (Filter: page, limit, status, paymentStatus, search).
- `GET /api/orders/:id`: Lấy chi tiết đơn hàng.
- `PATCH /api/orders/:id/status`: Cập nhật trạng thái đơn hàng.
- `PATCH /api/orders/:id/payment-status`: Cập nhật trạng thái thanh toán.
- `GET /api/orders/stats`: Lấy thống kê đơn hàng (tổng số, đơn mới, doanh thu - dùng cho Dashboard chung).
