# Kiến Trúc Frontend: Tính Năng Tích Điểm & Trừ Điểm (Loyalty Points Feature)

## 1. PHÂN RÃ COMPONENT (COMPONENT TREE)

### 1.1. Khách hàng Frontend (Client-side)
- `ProfilePage` **[SMART]**: Cập nhật để hiển thị số điểm của người dùng.
  - `PointsCard` **[SMART]**: Thẻ hiển thị tổng quan về điểm.
    - `TotalPointsDisplay` **[DUMB]**: Hiển thị số điểm hiện tại (Sử dụng màu Cam thương hiệu `text-[#ff8c42]` cho số điểm).
    - `PointsHistoryList` **[DUMB]**: Danh sách lịch sử tích/trừ điểm.
      - `PointsHistoryItem` **[DUMB]**: Ngày giao dịch, Loại (Tích/Trừ), Số điểm, Nội dung (Mã đơn hàng).

- `CheckoutPage` **[SMART]**: Cập nhật logic checkout để hỗ trợ trừ điểm.
  - `CheckoutRightColumn` **[DUMB]**: Tích hợp phần chọn dùng điểm.
    - `PointsRedemptionSection` **[SMART]**: 
      - `UserPointsStatus` **[DUMB]**: Hiển thị: "Bạn đang có X điểm (tương đương Yđ)".
      - `PointsUsageToggle` **[DUMB]**: Checkbox/Switch "Sử dụng điểm cho đơn hàng này".
      - `PointsInput` **[DUMB]**: Ô nhập số điểm muốn dùng (Mặc định fill số điểm tối đa có thể dùng).
    - `PricingBreakdown` **[DUMB]**: Cập nhật hiển thị:
      - Thêm dòng `PointsDiscount`: `- Zđ` (Sử dụng màu Đỏ mận `text-[#A63D40]`).
      - Cập nhật `TotalAmount`: Nếu trừ điểm bằng hoặc hơn tổng tiền, hiển thị `0đ`.

### 1.2. Quản trị Dashboard (Admin-side)
- `SettingsPage` **[SMART]**:
  - Thêm Tab `PointsSettingsTab` trong danh sách Tabs.
  - `PointsSettingsForm` **[SMART]**:
    - `PointsEnableToggle` **[DUMB]**: Bật/Tắt tính năng tích điểm.
    - `AccumulationRateInput` **[DUMB]**: Tỷ lệ tích (VD: 10,000đ = 1 điểm).
    - `RedemptionRateInput` **[DUMB]**: Tỷ lệ tiêu (VD: 1 điểm = 100đ).
    - `MinPointsToUseInput` **[DUMB]**: Số điểm tối thiểu để sử dụng.

## 2. QUẢN LÝ TRẠNG THÁI (STATE MANAGEMENT)

* **Client-side Local State:**
  - `usePoints`: Boolean (Trạng thái chọn dùng điểm).
  - `pointsToUse`: Number (Số điểm áp dụng).
  - `isValidating`: Boolean (Trạng thái loading khi tính lại tiền).

* **Global State (Zustand/Context):**
  - `userPoints`: Lưu thông tin điểm của user sau khi fetch.

* **Side Effects (API Calls):**
  - `fetchUserPoints()`: Lấy số điểm hiện tại của User.
  - Cập nhật `calculateOrder()` API: Gửi kèm `pointsToUse` để Backend tính toán số tiền được giảm và số tiền còn lại phải thanh toán.

## 3. CẤU TRÚC DỮ LIỆU (DATA INTERFACES)

```typescript
export interface UserPoints {
  currentPoints: number;
  pointsInVND: number;
}

export interface PointsHistory {
  id: string;
  type: 'EARNED' | 'SPENT';
  amount: number;
  orderId: string;
  createdAt: string;
}

export interface PointsSettings {
  isEnabled: boolean;
  accumulationRate: number; // 1 điểm = X VNĐ giá trị đơn hàng
  redemptionRate: number;   // 1 điểm = Y VNĐ giảm trừ
  minPointsNeeded: number;
}
```

## 4. LUỒNG NGHIỆP VỤ (BUSINESS LOGIC)

1. **Hiển thị điểm:** Khi User vào trang Checkout, hệ thống tự động check số điểm. Nếu điểm = 0 hoặc chưa login, ẩn phần `PointsRedemptionSection`.
2. **Quy đổi & Áp dụng:** 
   - Khi bật Toggle, client tính toán số điểm tối đa có thể dùng (không vượt quá tổng tiền đơn hàng).
   - Gọi API Backend để xác thực và trả về số tiền thanh toán cuối cùng.
3. **Trường hợp thanh toán 0đ:** Nếu điểm bao trả toàn bộ đơn hàng, `TotalAmount` về `0đ`, bỏ qua bước chọn phương thức thanh toán Online (Chỉ cần Submit).
