# KẾ HOẠCH KIẾN TRÚC FRONTEND: QUẢN LÝ NHÂN VIÊN

## 1. PHÂN RÃ COMPONENT (COMPONENT TREE)

### 1.1. Trang Danh sách Nhân viên (`/staff`)
- `StaffListPage` [SMART]
  - `DashboardLayout` (Master Layout)
    - `StaffHeader` [DUMB]
      - `PageTitle` ("Quản lý nhân viên")
      - `Button` ("Thêm nhân viên mới") -> Mở Modal `CreateStaffModal`
    - `StaffContentContainer` [DUMB]
      - `StaffFilterBar` [SMART]
        - `SearchInput` (Tìm kiếm theo tên, email hoặc số điện thoại)
        - `StatusSelect` (Lọc theo trạng thái: Hoạt động, Tạm khóa)
        - `RoleSelect` (Lọc theo vai trò: Admin, Staff)
      - `StaffTable` [SMART]
        - `TableHeader` (Nhân viên, Liên hệ, Vai trò, Trạng thái, Ngày tham gia, Thao tác)
        - `TableBody`
          - `StaffRow` [DUMB]
            - `StaffInfo` (Avatar + Tên hiển thị)
            - `ContactInfo` (Email + Số điện thoại)
            - `RoleBadge` (Admin/Staff)
            - `StatusBadge` (Active/Inactive)
            - `TimeDisplay` (Ngày tham gia)
            - `StaffActions` [SMART]
              - `ButtonIcon` (Xem chi tiết -> `/staff/[id]`)
              - `ButtonIcon` (Phân quyền -> Mở Modal `PermissionModal`)
      - `Pagination` [SMART]

### 1.2. Trang Chi tiết Nhân viên (`/staff/[id]`)
- `StaffDetailPage` [SMART]
  - `DashboardLayout`
    - `DetailHeader`
      - `BackButton` (Quay lại danh sách)
      - `HeaderTitle` (Tên nhân viên: Trần Văn B)
      - `ActionButtons`
        - `EditStaffButton`
        - `StatusToggle` (Nút gạt chuyển trạng thái nhanh)
    - `StaffDetailGrid` (Layout 2/1)
      - **Main Column (Left - 2/3)**
        - `StaffActivityCard` [SMART]
          - `CardTitle` ("Hoạt động gần đây")
          - `ActivityList` (Các hành động đã thực hiện trên hệ thống)
        - `StaffPermissionsCard` [SMART]
          - `CardTitle` ("Quyền hạn hiện tại")
          - `PermissionGroupList` (Hiển thị các nhóm quyền đang sở hữu)
      - **Side Column (Right - 1/3)**
        - `StaffProfileCard` [DUMB]
          - `AvatarLarge`
          - `InfoGroup` (Vai trò, Email, SĐT, Ngày bắt đầu làm việc)
        - `InternalNotesCard` [SMART] (Ghi chú nội bộ về nhân viên)

### 1.3. Modals & Overlays
- `CreateStaffModal`: Form tạo nhân viên mới (Email, Mật khẩu, Họ tên, SĐT, Vai trò).
- `PermissionModal`: Bảng chọn các quyền hạn cụ thể cho nhân viên.

## 2. QUẢN LÝ TRẠNG THÁI (STATE MANAGEMENT)

- **`staffList`**: TanStack Query (`useQuery`) để lấy danh sách user có role `ADMIN` hoặc `STAFF`.
- **`staffDetail`**: TanStack Query (`useQuery` theo `id`) lấy thông tin chi tiết.
- **`permissions`**: TanStack Query (`useQuery`) lấy danh sách tất cả các quyền có thể gán.
- **`staffPermissions`**: TanStack Query (`useQuery`) lấy danh sách quyền của một nhân viên cụ thể.
- **`filters`**: Sync với URL Search Params (search, status, role, page).
- **`staffMutation`**: `useMutation` để Thêm/Sửa/Xóa/Cập nhật trạng thái/Cập nhật quyền hạn.

## 3. CẤU TRÚC DỮ LIỆU (DATA INTERFACES)

```typescript
export enum UserRole {
  ADMIN = 'ADMIN',
  STAFF = 'STAFF'
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE'
}

export interface Permission {
  id: string;
  code: string; // e.g., 'MANAGE_PRODUCTS'
  name: string; // e.g., 'Quản lý sản phẩm'
  group: string; // e.g., 'Sản phẩm'
}

export interface Staff {
  id: number;
  email: string;
  fullName: string;
  phone?: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  avatar?: string;
  permissions?: Permission[];
}
```

## 4. CHIẾN LƯỢC UI/UX (Premium Standards)

- **Clean & Professional:** Sử dụng tông màu tối giản, phân cấp thông tin rõ ràng bằng Typography.
- **Interactive Feedback:** 
  - Loading states với Skeleton cho bảng và form.
  - Toast notification cho mọi hành động thành công/thất bại.
  - Confirmation Dialog trước khi thay đổi quyền hạn hoặc khóa tài khoản.
- **Efficient Filtering:** Tìm kiếm và lọc không làm load lại toàn bộ trang (URL-driven state).
- **Visual Cues:** Sử dụng Badge màu sắc khác nhau cho vai trò (Admin - Gold/Purple, Staff - Blue) và trạng thái.

## 5. API ENDPOINTS (Dự kiến)

- `GET /api/staff`: Lấy danh sách nhân viên (Lọc: role IN [ADMIN, STAFF]).
- `GET /api/staff/:id`: Lấy chi tiết nhân viên.
- `POST /api/staff`: Tạo nhân viên mới.
- `PATCH /api/staff/:id`: Cập nhật thông tin cơ bản.
- `PATCH /api/staff/:id/status`: Khóa/Mở khóa tài khoản.
- `GET /api/permissions`: Lấy danh sách toàn bộ quyền hệ thống.
- `PATCH /api/staff/:id/permissions`: Cập nhật danh sách quyền cho nhân viên.
