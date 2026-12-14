## 1. PHÂN RÃ COMPONENT (COMPONENT TREE)

### A. Trang Đăng Ký (RegisterPage)
- `RegisterFormContainer` **[SMART]**: Quản lý logic đăng ký, xử lý lỗi và gọi API.
  - `RegisterForm` **[DUMB]**: Form nhập liệu với các trường:
    - `InputGroup` (Họ và tên)
    - `InputGroup` (Email) - Validate định dạng email.
    - `InputGroup` (Số điện thoại)
    - `InputGroup` (Mật khẩu) - Type "password".
    - `InputGroup` (Xác nhận mật khẩu) - Type "password".
  - `SubmitButton`: Nút "Đăng ký" (Màu cam thương hiệu: `bg-[#ff8c42]`).
  - `LoginLink`: Liên kết chuyển hướng sang trang đăng nhập.

### B. Trang Đăng Nhập (LoginPage)
- `LoginFormContainer` **[SMART]**: Quản lý logic đăng nhập, lưu token vào cookie/localstorage.
  - `LoginForm` **[DUMB]**: Form nhập liệu:
    - `InputGroup` (Email)
    - `InputGroup` (Mật khẩu)
  - `SubmitButton`: Nút "Đăng nhập" (Màu cam thương hiệu: `bg-[#ff8c42]`).
  - `RegisterLink`: Liên kết chuyển hướng sang trang đăng ký.

### C. Trang Cá Nhân (ProfilePage)
- `ProfileContainer` **[SMART]**: Lấy thông tin user và lịch sử đơn hàng từ API.
  - `UserInfoCard` **[DUMB]**: Hiển thị thông tin: Tên, Email, SĐT (Bo góc `rounded-2xl`).
  - `OrderHistoryList` **[DUMB]**: Danh sách các đơn hàng đã mua.
    - `OrderItem` **[DUMB]**: Thông tin từng đơn hàng (Mã đơn, ngày mua, tổng tiền, trạng thái).
  - `LogoutButton`: Nút "Đăng xuất" (Màu đỏ mận: `bg-[#A63D40]`).

### D. Header (Cập nhật)
- `UserMenu` **[SMART]**: Hiển thị dựa trên trạng thái đăng nhập.
  - `GuestLinks`: Nút Đăng nhập/Đăng ký nếu chưa login.
  - `AuthenticatedMenu`: Lời chào "Chào, {Tên}" và liên kết tới trang Profile.

## 2. QUẢN LÝ TRẠNG THÁI (STATE MANAGEMENT)

* **`user` (Thông tin người dùng):** Lưu trữ trong Global State (Zustand/Redux hoặc React Context) để truy cập từ Header và Profile.
* **`isAuthenticated` (Trạng thái đăng nhập):** Boolean để kiểm tra quyền truy cập các route bảo mật (Private Routes).
* **`authError` (Thông báo lỗi):** Chuỗi hiển thị lỗi khi đăng nhập/đăng ký thất bại.
* **`isLoading` (Trạng thái gửi form):** Vô hiệu hóa nút submit khi đang xử lý API.

## 3. CẤU TRÚC DỮ LIỆU (DATA INTERFACES)

```typescript
// Thông tin người dùng cơ bản
export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl?: string;
}

// Dữ liệu đăng ký
export interface RegisterInput {
  fullName: string;
  email: string;
  phone: string;
  password: confirmationPassword;
}

// Dữ liệu đơn hàng trong lịch sử
export interface OrderBrief {
  id: string;
  orderDate: string;
  totalAmount: number;
  status: 'PENDING' | 'SHIPPING' | 'DELIVERED' | 'CANCELLED';
}
```

## 4. LUỒNG XỬ LÝ (FLOW)

### Đăng ký:
1. Người dùng nhập đầy đủ thông tin.
2. Client-side validation: Email đúng định dạng, Mật khẩu khớp nhau.
3. Gọi API `POST /api/auth/register`.
4. Thành công -> Tự động đăng nhập hoặc chuyển hướng sang trang Login với thông báo thành công.

### Đăng nhập:
1. Người dùng nhập Email và Mật khẩu.
2. Gọi API `POST /api/auth/login`.
3. Nhận Token (JWT) -> Lưu vào Cookie (HttpOnly nếu có thể) hoặc LocalStorage.
4. Cập nhật Global State `user` và chuyển hướng về trang chủ hoặc trang trước đó.

### Đăng xuất:
1. Người dùng nhấn "Đăng xuất".
2. Xóa Token khỏi bộ nhớ/Cookie.
3. Reset Global State `user` về `null`.
4. Chuyển hướng về trang chủ.
