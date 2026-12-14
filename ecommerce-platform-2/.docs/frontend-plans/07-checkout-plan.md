# Kiến Trúc Frontend: Trang Thanh Toán (Checkout Page)

## 1. PHÂN RÃ COMPONENT (COMPONENT TREE)

- `CheckoutPage` **[SMART]**: Component trang chính, đóng vai trò Container.
  - Quản lý logic fetch thông tin người dùng (nếu đã login).
  - Quản lý logic tính toán tổng tiền (gọi API backend để đảm bảo an toàn).
  - Quản lý trạng thái form thông tin người nhận, phương thức vận chuyển và thanh toán.
  - Xử lý gửi đơn hàng (Submit Order).
  - `CheckoutLayout` **[DUMB]**: Layout chia 2 cột (Cột trái: Thông tin; Cột phải: Tổng kết đơn hàng).
    - `CheckoutLeftColumn` **[DUMB]**: Nhóm các form nhập liệu thông tin khách hàng.
      - `CustomerInfoForm` **[DUMB]**: Các trường nhập: Họ tên, Email, Số điện thoại, Địa chỉ. Tự động điền nếu user đã login.
      - `ShippingMethodSelector` **[DUMB]**: Danh sách các phương thức vận chuyển (Giao hàng nhanh, Hỏa tốc...).
      - `OrderNotesInput` **[DUMB]**: Ô nhập liệu ghi chú đơn hàng.
      - `TermsAgreement` **[DUMB]**: Checkbox xác nhận điều khoản dịch vụ.
    - `CheckoutRightColumn` **[DUMB]**: Nhóm thông tin tóm tắt đơn hàng và thanh toán.
      - `OrderSummaryMiniCart` **[DUMB]**: Hiển thị danh sách sản phẩm rút gọn (Ảnh, Tên, Số lượng, Giá).
      - `CouponSection` **[DUMB]**: Input nhập mã giảm giá và nút áp dụng.
      - `PricingBreakdown` **[DUMB]**: Hiển thị chi tiết: Tạm tính, Phí ship, Giảm giá, Tổng cộng (Giá tổng dùng `text-red-600 font-bold`).
      - `PaymentMethodSelector` **[DUMB]**: Lựa chọn COD hoặc QR Code.
      - `SubmitOrderButton` **[DUMB]**: Nút "Thanh toán" màu Cam thương hiệu (`bg-[#ff8c42]`).
  - `PaymentModals` **[DUMB]**: Các popup hiển thị sau khi nhấn thanh toán tùy theo phương thức.
    - `CODPopup`: Hiển thị thông báo hướng dẫn thanh toán cho shipper.
    - `QRCodePopup`: Hiển thị mã QR, đồng hồ đếm ngược và nút tải ảnh QR.

## 2. QUẢN LÝ TRẠNG THÁI (STATE MANAGEMENT)

* **State quản lý Local (`useState` / React Hook Form):**
  - `checkoutForm`: Lưu trữ thông tin người nhận (Họ tên, ĐT, Địa chỉ...).
  - `selectedShippingMethod`: ID của phương thức vận chuyển đã chọn.
  - `selectedPaymentMethod`: `COD` hoặc `QR_CODE`.
  - `couponCode`: Mã giảm giá đang nhập.
  - `isSubmitting`: Trạng thái loading khi đang gửi đơn hàng.

* **State quản lý Global (Zustand):**
  - `cartItems`: Lấy danh sách sản phẩm từ giỏ hàng để hiển thị tóm tắt.
  - `userProfile`: Thông tin user đã đăng nhập để tự động fill form.

* **Side Effects (API Calls):**
  - `fetchShippingMethods`: Lấy danh sách phí ship.
  - `validateCoupon`: Kiểm tra mã giảm giá và trả về số tiền giảm.
  - `createOrder`: Gửi toàn bộ thông tin lên backend để tạo đơn hàng và nhận về `orderId`/`paymentUrl`.

## 3. CẤU TRÚC DỮ LIỆU (DATA INTERFACES)

```typescript
// Thông tin đơn hàng gửi lên API
export interface CreateOrderRequest {
  customerInfo: {
    fullName: string;
    email: string;
    phone: string;
    address: string;
  };
  shippingMethodId: string;
  paymentMethod: 'COD' | 'QR_CODE';
  couponCode?: string;
  items: {
    productId: string;
    quantity: number;
  }[];
  notes?: string;
}

// Thông tin phương thức vận chuyển
export interface ShippingMethod {
  id: string;
  name: string;
  price: number;
  estimatedDelivery: string;
}

// Kết quả tính toán đơn hàng từ Backend
export interface OrderCalculation {
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  totalAmount: number;
}
```

## 4. LUỒNG NGHIỆP VỤ (BUSINESS LOGIC)

1. **Auto-fill**: Nếu `userProfile` tồn tại, tự động điền vào `CustomerInfoForm`.
2. **Pricing Validation**: Mỗi khi thay đổi `shippingMethod` hoặc áp dụng `couponCode`, gọi API tính lại `OrderCalculation`. TUYỆT ĐỐI không tự tính ở Frontend.
3. **Payment Popup**:
   - Nếu chọn `COD`: Sau khi `createOrder` thành công, hiện `CODPopup` rồi điều hướng về trang "Cảm ơn".
   - Nếu chọn `QR_CODE`: Hiện `QRCodePopup` với mã QR động. Đợi Webhook từ Backend báo `PAID` hoặc user ấn xác nhận.
