# KẾ HOẠCH KIẾN TRÚC FRONTEND: THIẾT LẬP HỆ THỐNG (SETTINGS)

## 1. PHÂN RÃ COMPONENT (COMPONENT TREE)

### 1.1. Trang Cấu hình Hệ thống (`/settings`)
- `SettingsPage` [SMART]
  - `DashboardLayout` (Master Layout)
    - `SettingsHeader` [DUMB]
      - `PageTitle` ("Cấu hình hệ thống")
      - `SaveSettingsButton` [SMART] (Nút lưu chung hoặc lưu theo từng tab)
    - `SettingsContentLayout` (Layout 1/3 - 2/3 hoặc dạng Tabs ngang)
      - **Sidebar Navigation / Tabs** (`SettingsTabs`) [DUMB]
        - `TabItem` ("Cấu hình chung")
        - `TabItem` ("Quản lý Banners")
        - `TabItem` ("Menu Navigation")
        - `TabItem` ("Thông tin Liên hệ & SEO")
        - `TabItem` ("Cấu hình Email/SMTP")
      - **Main Content Area** (`SettingsContainer`) [SMART]
        - `GeneralSettingsForm` (Logo, Favicon, Title, Description)
        - `BannerSettingsForm` (Sử dụng `RepeaterField`)
          - `RepeaterContainer`
            - `BannerItem` (Ảnh, Link, Tiêu đề, Thứ tự)
            - `AddButton` ("Thêm Banner mới")
        - `NavigationSettingsForm` (Sử dụng `RepeaterField` lồng nhau cho menu đa cấp)
          - `MenuItem` (Tên menu, URL, Thứ tự, Dropdown con)
        - `ContactSettingsForm` (Hotline, Email, Address, Social Links)
        - `SMTPSettingsForm` (Host, Port, User, Pass)

### 1.2. Các Component Dùng chung (Shared Components)
- `RepeaterField` [SMART]: Quản lý thêm/xóa/sửa các item trong một mảng.
  - Hỗ trợ Drag & Drop để thay đổi thứ tự (Sử dụng `dnd-kit` hoặc `react-beautiful-dnd`).
- `ImageUploadField` [DUMB]: Component upload ảnh có preview, hỗ trợ xóa/thay đổi.
- `SettingInput` [DUMB]: Wrapper cho các input chuẩn (Text, Number, TextArea) với Label và Helper text.
- `SettingToggle` [DUMB]: Switch bật/tắt các tính năng (VD: Chế độ bảo trì, Cho phép đăng ký).

## 2. QUẢN LÝ TRẠNG THÁI (STATE MANAGEMENT)

- **`settings`**: TanStack Query (`useQuery`) để lấy toàn bộ hoặc theo nhóm settings từ backend.
- **`activeTab`**: Sync với URL Search Params (`?tab=general`) để giữ trạng thái khi reload trang.
- **`formState`**: Sử dụng `react-hook-form` để quản lý dữ liệu nhập liệu, validation và dirty state (cảnh báo khi thoát mà chưa lưu).
- **`settingsMutation`**: TanStack Query (`useMutation`) để gửi yêu cầu lưu cấu hình. 
  - Thực hiện `invalidateQueries` để cập nhật lại dữ liệu mới nhất.

## 3. CẤU TRÚC DỮ LIỆU (DATA INTERFACES)

```typescript
export enum SettingType {
  TEXT = 'TEXT',
  NUMBER = 'NUMBER',
  BOOLEAN = 'BOOLEAN',
  IMAGE = 'IMAGE',
  REPEATER = 'REPEATER',
  JSON = 'JSON'
}

export interface SettingMetadata {
  key: string;
  label: string;
  description?: string;
  type: SettingType;
  group: string;
}

export interface SettingValue {
  key: string;
  value: any; // Có thể là string, boolean, hoặc mảng đối tượng cho repeater
}

export interface BannerItem {
  id: string;
  image: string;
  link: string;
  title?: string;
  order: number;
}

export interface MenuItem {
  id: string;
  label: string;
  url: string;
  order: number;
  parentId?: string;
  children?: MenuItem[];
}
```

## 4. CHIẾN LƯỢC UI/UX (Premium Standards)

- **Performance First:** Tải dữ liệu theo từng tab nếu cấu hình quá lớn để đảm bảo "tốc độ tải siêu nhanh" như yêu cầu.
- **Whitespace & Clean Layout:** Sử dụng `rounded-2xl` cho các khối nội dung. Khoảng cách giữa các field rộng rãi, dễ nhìn.
- **Repeater UX:** Khi thêm mới một item trong danh sách (Banner/Menu), tự động cuộn đến item mới và focus vào field đầu tiên.
- **Auto-save or Clear Save UX:** Hiển thị thanh "Unsaved changes" ở dưới cùng khi người dùng có thay đổi, giúp họ không quên lưu.
- **Optimistic UI:** (Tùy chọn) Cập nhật UI ngay lập tức khi thay đổi thứ tự Banner/Menu trước khi API phản hồi.

## 5. API ENDPOINTS (Dự kiến)

- `GET /api/settings`: Lấy toàn bộ settings (hoặc theo nhóm qua query params `?group=xxx`).
- `PATCH /api/settings`: Cập nhật nhiều settings cùng lúc (Key-Value pairs).
- `POST /api/settings/upload`: Endpoint riêng để xử lý upload ảnh trong settings (Logo, Banners).
- `GET /api/settings/public`: Endpoint không cần token để frontend (client) lấy các cấu hình công khai (Logo, Menu, SEO).
