# KẾ HOẠCH KIẾN TRÚC FRONTEND: QUẢN LÝ KHÁCH HÀNG

## 1. PHÂN RÃ COMPONENT (COMPONENT TREE)

### 1.1. Trang Danh sách Khách hàng (`/customers`)
- `CustomerListPage` [SMART]
  - `DashboardLayout` (Master Layout)
    - `CustomerHeader` [DUMB]
      - `PageTitle` ("Quản lý khách hàng")
      - `Button` ("Thêm khách hàng thủ công") -> Mở Modal hoặc điều hướng sang `/customers/new`
    - `CustomerContentContainer` [DUMB]
      - `CustomerFilterBar` [SMART]
        - `SearchInput` (Tìm kiếm theo tên, email hoặc số điện thoại)
        - `StatusSelect` (Lọc theo trạng thái: Hoạt động, Tạm khóa, Ngừng hoạt động)
        - `RoleSelect` (Lọc theo vai trò: Khách hàng, Khách vãng lai)
      - `CustomerTable` [SMART]
        - `TableHeader` (Khách hàng, Liên hệ, Trạng thái, Ngày tham gia, Thao tác)
        - `TableBody`
          - `CustomerRow` [DUMB]
            - `CustomerInfo` (Avatar + Tên hiển thị)
            - `ContactInfo` (Email + Số điện thoại bên dưới)
            - `StatusBadge` (Active/Suspended/Inactive)
            - `TimeDisplay` (Ngày đăng ký/tham gia)
            - `CustomerActions` [SMART]
              - `ButtonIcon` (Xem chi tiết -> `/customers/[id]`)
              - `ButtonIcon` (Chỉnh sửa nhanh)
      - `Pagination` [SMART]

### 1.2. Trang Chi tiết Khách hàng (`/customers/[id]`)
- `CustomerDetailPage` [SMART]
  - `DashboardLayout`
    - `DetailHeader`
      - `BackButton` (Quay lại danh sách)
      - `HeaderTitle` (Tên khách hàng: Nguyễn Văn A)
      - `ActionButtons`
        - `EditProfileButton`
        - `StatusToggle` (Nút gạt chuyển trạng thái nhanh)
    - `CustomerDetailGrid` (Layout 2/1)
      - **Main Column (Left - 2/3)**
        - `AddressListCard` [SMART]
          - `CardTitle` ("Sổ địa chỉ")
          - `AddressItem` (Tên người nhận, SĐT, Địa chỉ chi tiết, Badge "Mặc định")
        - `OrderHistoryCard` [SMART]
          - `CardTitle` ("Lịch sử đơn hàng")
          - `OrderHistoryTable` (Mã đơn, Tổng tiền, Trạng thái, Thời gian)
          - `Pagination` (Dành riêng cho danh sách đơn hàng của khách)
      - **Side Column (Right - 1/3)**
        - `ProfileSummaryCard` [DUMB]
          - `AvatarLarge`
          - `InfoGroup` (Hạng thành viên, Tổng chi tiêu, Số đơn hàng đã mua)
        - `NotesCard` [SMART] (Ghi chú nội bộ về khách hàng của admin)

## 2. QUẢN LÝ TRẠNG THÁI (STATE MANAGEMENT)

- **`customers`**: TanStack Query (`useQuery`) để lấy danh sách khách hàng.
- **`customerDetail`**: TanStack Query (`useQuery` theo `id`) lấy thông tin định danh.
- **`customerAddresses`**: TanStack Query (`useQuery`) lấy danh sách địa chỉ.
- **`customerOrders`**: TanStack Query (`useQuery`) lấy lịch sử mua hàng (có phân trang riêng).
- **`filters`**: Sync với URL Search Params (search, status, role, page).
- **`customerMutation`**: TanStack Query (`useMutation`) để cập nhật thông tin hoặc trạng thái khách hàng.

## 3. CẤU TRÚC DỮ LIỆU (DATA INTERFACES)

```typescript
export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED'
}

export enum UserRole {
  CUSTOMER = 'CUSTOMER',
  GUEST = 'GUEST'
}

export interface Address {
  id: string;
  receiverName: string;
  phone: string;
  street: string;
  ward?: string;
  district?: string;
  city: string;
  isDefault: boolean;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  status: UserStatus;
  role: UserRole;
  createdAt: string;
  totalOrders: number;
  totalSpent: number;
}

export interface CustomerOrderBrief {
  id: string;
  totalAmount: number;
  status: string;
  createdAt: string;
}
```

## 4. CHIẾN LƯỢC UI/UX (Premium Standards)

- **Whitespace & Cleanliness:** Tuân thủ triết lý tối giản, sử dụng khoảng cách (gap) lớn để tạo sự thoáng đãng.
- **Soft Corners:** Tất cả các Card và Button sử dụng `rounded-2xl` (16px) hoặc `rounded-3xl` tùy kích thước.
- **Real-time Feedback:** Hiển thị Toast thông báo ngay khi cập nhật trạng thái khách hàng thành công.
- **Skeleton Loading:** Áp dụng cho bảng danh sách và các card thông tin chi tiết để tránh tình trạng layout shift.
- **Empty States:** Thiết kế minh họa đẹp mắt cho trường hợp khách hàng chưa có địa chỉ hoặc chưa có đơn hàng nào.

## 5. API ENDPOINTS (Dự kiến)

- `GET /api/customers`: Lấy danh sách khách hàng (Query: page, limit, search, status, role).
- `GET /api/customers/:id`: Lấy thông tin cơ bản khách hàng.
- `GET /api/customers/:id/addresses`: Lấy danh sách địa chỉ.
- `GET /api/customers/:id/orders`: Lấy lịch sử đơn hàng (Query: page, limit).
- `PATCH /api/customers/:id/status`: Cập nhật trạng thái khách hàng (Active/Suspended).
- `POST /api/customers`: Tạo khách hàng mới thủ công.
