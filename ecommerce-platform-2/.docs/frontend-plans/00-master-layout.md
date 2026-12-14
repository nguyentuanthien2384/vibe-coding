# KẾ HOẠCH KIẾN TRÚC FRONTEND: MASTER LAYOUT

## 1. PHÂN RÃ COMPONENT (COMPONENT TREE)

- `MasterLayout` [SMART]
  - `Header` [SMART]
    - `Logo` [DUMB] *(Shared UI)*
    - `SearchBar` [SMART]
      - `SearchInput` [DUMB] *(Shared UI)*
      - `SearchSuggestions` [DUMB]
    - `UserActions` [SMART]
      - `LoginButton` [DUMB] *(Shared UI)*
      - `CartIconWidget` [DUMB] *(Shared UI)*
  - `MainContent` [DUMB]
  - `GlobalFooter` [DUMB]
    - `FooterColumnContact` [DUMB]
    - `FooterColumnPolicies` [DUMB]
    - `FooterColumnApps` [DUMB]

## 2. QUẢN LÝ TRẠNG THÁI (STATE MANAGEMENT)

- **`searchQuery`** (Từ khóa tìm kiếm hiện tại)
  - **Chiến lược:** URL Query Parameters (`?q=keyword`).
  - **Lý do:** Giúp người dùng có thể chia sẻ link hoặc lưu bookmark kết quả tìm kiếm dễ dàng. State nội bộ `useState` có thể dùng cho text input tạm thời trong lúc đang gõ, sau khi submit sẽ đẩy lên URL.

- **`cartItemCount`** (Tổng số lượng đồ trong giỏ hàng)
  - **Chiến lược:** Global State (Zustand/Pinia).
  - **Lý do:** Cần được truy cập từ nhiều nơi trong ứng dụng (từ danh sách sản phẩm, chi tiết sản phẩm, trang thanh toán). Component Header chỉ subscribe để lấy con số tổng render UI.

- **`isSearchFocused`** / **`searchSuggestions`** (Gợi ý tìm kiếm / Trạng thái focus)
  - **Chiến lược:** Local State (`useState`).
  - **Lý do:** Đây là trạng thái trình diễn UI rẽ nhánh cục bộ chỉ phục vụ cho tương tác ngay phía dưới thanh tìm kiếm.

- **`authState`** (Trạng thái đăng nhập)
  - **Chiến lược:** Global State (Zustand/Pinia).
  - **Lý do:** Dùng chung cho toàn hệ thống để quyết định render nút Đăng nhập hay thông tin avatar tài khoản cá nhân.

## 3. CẤU TRÚC DỮ LIỆU (DATA INTERFACES)

```typescript
export interface LogoProps {
  src?: string;
  altText?: string;
  width?: number;
  height?: number;
  className?: string; // Tuỳ biến style
}

export interface SearchInputProps {
  value: string;
  placeholder?: string;
  isLoading?: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
}

export interface CartIconWidgetProps {
  count: number;
  onClick: () => void;
}

export interface UserActionsProps {
  isLoggedIn: boolean;
  avatarUrl?: string;
  onLoginClick: () => void;
  onCartClick: () => void;
  cartCount: number;
}

export interface MainContentProps {
  children: React.ReactNode;
  className?: string;
}

export interface FooterLink {
  label: string;
  href: string;
  isExternal?: boolean;
}

export interface FooterColumnProps {
  title: string;
  links: FooterLink[];
}
```
