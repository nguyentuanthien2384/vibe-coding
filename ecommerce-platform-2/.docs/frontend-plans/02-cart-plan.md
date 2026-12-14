# Kiến trúc Frontend: Giỏ Hàng Trượt (Slide-out Cart Drawer)

## 1. PHÂN RÃ COMPONENT (COMPONENT TREE)

- `CartDrawer` [SMART]
  - Quản lý logic đóng/mở Drawer từ Global State. Gọi API lấy và cập nhật dữ liệu giỏ hàng.
  - `CartDrawerOverlay` [DUMB] (Shared UI tiềm năng: Dùng chung cho Modal/Drawer)
    - Nhận prop `onClose` để đóng Drawer. Hiển thị nền mờ (`backdrop-blur`).
  - `CartDrawerPanel` [DUMB]
    - Giao diện khung chứa Drawer trượt vào từ cạnh phải màn hình.
    - `CartHeader` [DUMB]
      - Hiển thị tiêu đề "Giỏ hàng" và Nút đóng.
    - `CartItemList` [DUMB]
      - Container có thanh cuộn (scrollable) chứa danh sách sản phẩm.
      - `CartItem` [DUMB]
        - Hiển thị thông tin tổng quan của 1 sản phẩm (Ảnh, Tên, Giá).
        - `QuantitySelector` [DUMB] (Shared UI tiềm năng)
          - Hiển thị nút `[+]`, `[-]` và số lượng đang chọn.
        - `RemoveButton` [DUMB]
          - Nút xóa sản phẩm khỏi giỏ.
    - `CartSummaryFooter` [DUMB]
      - Phần Footer cố định (sticky) phía dưới.
      - Component hiển thị "Tạm tính", "Phí giao hàng", "Tổng tiền".
      - `CheckoutButton` [DUMB] (Shared UI tiềm năng)
        - Nút Thanh toán rực rỡ (`bg-orange-600`).

## 2. QUẢN LÝ TRẠNG THÁI (STATE MANAGEMENT)

**Global State (Zustand hoặc Redux Toolkit)**
- `isOpen` (`boolean`): Trạng thái mở/đóng Cart Drawer (Kích hoạt từ nhiều nơi như Header, Product Card).
- `items` (`CartItemModel[]`): Mảng dữ liệu các sản phẩm đang có trong giỏ hàng.
- `isLoading` (`boolean`): Trạng thái load dữ liệu giỏ hàng ban đầu từ server.

**Local State (`useState` / `useReducer`)**
- `updatingItemIds` (`Set<string>` hoặc `Record<string, boolean>`): Lưu trạng thái ID của các item đang được gọi API cập nhật số lượng/xóa, dùng để hiện thị Spinner riêng biệt cho `CartItem` đó mà không vô hiệu hóa toàn màn hình.

**URL Query Parameters**
- Không sử dụng URL Query Parameter để lưu trữ dữ liệu giỏ hàng vì độ dài bị hạn chế.
- *(Tùy chọn nâng cao)* `?drawer=cart`: Có thể đồng bộ trạng thái `isOpen` lên URL Query để hỗ trợ phím Back của trình duyệt đóng Drawer thay vì lùi trang, gia tăng trải nghiệm người dùng.

## 3. CẤU TRÚC DỮ LIỆU (DATA INTERFACES)

```typescript
export interface ProductThumbnail {
  url: string;
  altText: string;
}

export interface CartItemModel {
  id: string; // Cart line item ID
  productId: string;
  name: string;
  price: number; 
  quantity: number;
  thumbnail: ProductThumbnail;
}

// Định nghĩa Props cho CartItem
export interface CartItemProps {
  item: CartItemModel;
  isUpdating: boolean;
  onUpdateQuantity: (id: string, newQuantity: number) => void;
  onRemove: (id: string) => void;
}

// Định nghĩa Props cho QuantitySelector dùng chung
export interface QuantitySelectorProps {
  value: number;
  min?: number;
  max?: number;
  disabled?: boolean;
  onIncrease: () => void;
  onDecrease: () => void;
}

// Định nghĩa Props cho CartSummaryFooter
export interface CartSummaryFooterProps {
  subtotal: number;
  shippingFee: number; // Nếu bằng 0 thì hiển thị chữ "Miễn phí" xanh lá
  total: number;
  onCheckout: () => void;
  isCheckingOut: boolean;
}
```
