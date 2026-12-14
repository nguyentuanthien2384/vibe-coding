## 1. HỆ THỐNG LƯỚI & BỐ CỤC (LAYOUT SYSTEM)

- **Auth Container (Login/Register):**
  - Bố cục: Căn giữa màn hình (Centered). Sử dụng `max-w-[480px]` cho form để tạo cảm giác tập trung.
  - Phông nền: Trắng tinh khiết hoặc xám cực nhạt để làm nổi bật khối form.
- **Profile Layout:**
  - Sidebar (Trái - 25%): Chứa menu điều hướng (Thông tin cá nhân, Lịch sử đơn hàng, Đăng xuất).
  - Main Content (Phải - 75%): Hiển thị chi tiết nội dung tương ứng.
- **Form Groups:**
  - Bố cục: Mỗi trường input chiếm 1 dòng, khoảng cách `gap-4`.

## 2. ĐẶC TẢ COMPONENT (COMPONENT SPECS)

- **`InputGroup`**
  - **Box Style:** `rounded-xl border border-gray-200 bg-white px-4 py-3 w-full focus-within:ring-2 focus-within:ring-[#ff8c42] focus-within:border-transparent transition-all`.
  - **Typography:** Label nhỏ gọn phía trên, Input text `text-sm text-gray-800`.
  - **Validation:** Khi có lỗi, viền chuyển sang màu đỏ `border-red-500` và hiển thị text lỗi phía dưới.

- **`SubmitButton` (CTA)**
  - **Box Style:** `w-full py-4 text-center text-sm font-bold uppercase tracking-wider text-white bg-[#ff8c42] rounded-xl shadow-lg shadow-orange-200 hover:bg-[#e67e3a] hover:-translate-y-0.5 transition-all`.

- **`UserInfoCard`**
  - **Box Style:** `bg-white p-8 rounded-2xl border border-gray-100 shadow-sm`.
  - **Avatar:** Vòng tròn lớn `w-24 h-24 bg-orange-100 flex items-center justify-center text-2xl font-black text-[#ff8c42]`.

- **`OrderItem`**
  - **Box Style:** `flex justify-between items-center p-4 border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-all`.
  - **Status Badges:** 
    - DELIVERED: `bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full`.
    - PENDING: `bg-yellow-100 text-yellow-700 text-[10px] font-bold px-2 py-0.5 rounded-full`.

- **`LogoutButton`**
  - **Box Style:** `flex items-center gap-2 text-[#A63D40] font-bold text-sm hover:opacity-80 transition-all`.

## 3. RÀNG BUỘC MÀU SẮC (COLOR CONSTRAINTS)

- **Màu thương hiệu (Primary):** `#ff8c42` (Dùng cho Nút Đăng nhập/Đăng ký, Trạng thái focus).
- **Màu cảnh báo/Đăng xuất (Accent):** `#A63D40` (Dùng cho nút Đăng xuất, Thông báo lỗi).
- **Màu nền (Surface):** `bg-[#FAFAFA]` cho toàn trang, `bg-white` cho khối Form/Card.
- **Màu văn bản:** 
  - Heading: `text-gray-900`.
  - Body: `text-gray-600`.
  - Link: `text-[#ff8c42] font-bold hover:underline`.

## 4. MOCK DATA (DỮ LIỆU HIỂN THỊ)

- **User Profile:**
  - **Tên:** Nguyễn Văn Dev
  - **Email:** dev.nguyen@techbite.vn
  - **SĐT:** 0901 234 567
- **Lịch sử đơn hàng:**
  1. **Mã:** #TB12345 - **Ngày:** 15/04/2026 - **Tổng:** 250.000 đ - **Trạng thái:** DELIVERED
  2. **Mã:** #TB12346 - **Ngày:** 17/04/2026 - **Tổng:** 120.000 đ - **Trạng thái:** PENDING
