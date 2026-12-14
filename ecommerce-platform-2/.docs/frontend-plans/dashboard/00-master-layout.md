# KẾ HOẠCH KIẾN TRÚC FRONTEND: DASHBOARD MASTER LAYOUT

## 1. PHÂN RÃ COMPONENT (COMPONENT TREE)

- `DashboardLayout` [SMART]
  - `Sidebar` [SMART]
    - `DashboardLogo` [DUMB]
    - `SidebarNav` [SMART]
      - `SidebarItem` [DUMB]
    - `SidebarSectionTitle` [DUMB]
    - `SidebarActionGroup` [SMART]
      - `SidebarItem` [DUMB] (Settings, Logout)
  - `DashboardMain` [DUMB]
    - `DashboardHeader` [SMART]
      - `DashboardSearch` [SMART]
      - `DashboardHeaderActions` [SMART]
        - `NotificationCenter` [SMART]
        - `LanguagePicker` [SMART]
        - `AdminProfileWidget` [SMART]
    - `DashboardPageContent` [DUMB] (Slot for children)

## 2. QUẢN LÝ TRẠNG THÁI (STATE MANAGEMENT)

- **`isSidebarOpen`** (Trạng thái đóng/mở sidebar trên mobile)
  - **Chiến lược:** Local State (`useState`) hoặc Layout Context.
  - **Lý do:** Chỉ phục vụ tương tác responsive cục bộ của layout.

- **`activeMenuKey`** (Menu đang được chọn)
  - **Chiến lược:** URL Pathname / Router State.
  - **Lý do:** Đồng bộ menu active với đường dẫn hiện tại của trình duyệt.

- **`dashboardSearchQuery`** (Từ khóa tìm kiếm trong dashboard)
  - **Chiến lược:** Local State (`useState`).
  - **Lý do:** Thường dùng để filter nhanh danh sách hoặc điều hướng, chưa cần đẩy lên URL trừ khi là trang kết quả tìm kiếm tập trung.

- **`adminInfo`** (Thông tin admin hiện tại)
  - **Chiến lược:** Global State (Zustand).
  - **Lý do:** Cần hiển thị ở Header và dùng cho các logic phân quyền (Permission) xuyên suốt các trang dashboard.

## 3. CẤU TRÚC DỮ LIỆU (DATA INTERFACES)

```typescript
export interface SidebarItemProps {
  icon: string; // Lucide icon name
  label: string;
  href: string;
  isActive?: boolean;
  isCollapsed?: boolean;
  badgeCount?: number;
}

export interface AdminProfileProps {
  name: string;
  role: string;
  avatarUrl: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  time: string;
  isRead: boolean;
  type: 'order' | 'system' | 'message';
}

export interface DashboardSearchProps {
  placeholder?: string;
  onSearch: (query: string) => void;
}
```

## 4. CHIẾN LƯỢC UI/UX (Dựa trên Mockup)

- **Layout Structure:** 
  - Sidebar cố định bên trái (Desktop: 240px, Mobile: Drawer).
  - Header sticky top-0, z-index cao.
  - Background tổng thể: `#F5F6FA`.
- **Typography:** Sử dụng font `Nunito Sans` làm chủ đạo.
- **Color Palette:** 
  - Primary: `#4880FF` (Blue).
  - Success: `#00B69B`.
  - Warning: `#FEC53D`.
  - Danger: `#F93C65`.
- **Interactions:** 
  - Hover hiệu ứng đổi màu nhẹ (`#F1F4F9`) cho sidebar items.
  - Active item có background Blue + chữ White.
