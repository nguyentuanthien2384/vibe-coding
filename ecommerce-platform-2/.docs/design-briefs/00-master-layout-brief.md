1. HỆ THỐNG LƯỚI & BỐ CỤC (LAYOUT SYSTEM):
- Root Layout: `min-h-screen flex flex-col bg-gray-50 font-sans text-gray-900`
- Header Section (Top Navigation): `sticky top-0 z-50 h-16 bg-white border-b border-gray-200 shadow-sm`
  - Header Inner: `max-w-7xl mx-auto px-4 lg:px-8 w-full h-full flex items-center justify-between gap-4`
- Main Content Section: `flex-1 w-full max-w-7xl mx-auto px-4 lg:px-8 py-8`
- Global Footer Section: `w-full bg-white border-t border-gray-200 py-12`
  - Footer Inner: `max-w-7xl mx-auto px-4 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8`

2. ĐẶC TẢ COMPONENT (COMPONENT SPECS):
- `Logo` [DUMB]:
  + Box Style: Kích thước cố định (VD: `h-8 w-auto`), không nền, không viền.
  + Typography: `text-2xl font-extrabold tracking-tight text-blue-600`.
  + Trạng thái tương tác: `hover:opacity-80 transition-opacity cursor-pointer`.

- `SearchInput` [DUMB]:
  + Box Style: `w-full max-w-xl rounded-full border border-gray-300 bg-gray-100 px-5 py-2.5 shadow-inner focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500`.
  + Typography: `text-sm text-gray-900 placeholder-gray-500`.
  + Trạng thái tương tác: `transition-all duration-200`.

- `SearchSuggestions` [DUMB]:
  + Box Style: `absolute top-full mt-2 w-full max-w-xl bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden py-2 z-50`.
  + Typography: `text-sm text-gray-700`.
  + Trạng thái tương tác: Các mục gọi ý `px-4 py-2 hover:bg-gray-50 cursor-pointer transition-colors`.

- `LoginButton` [DUMB]:
  + Box Style: `px-4 py-2 bg-blue-600 rounded-lg shadow-sm border border-transparent flex items-center justify-center`.
  + Typography: `text-sm font-medium text-white`.
  + Trạng thái tương tác: `hover:bg-blue-700 hover:shadow-md active:scale-95 transition-all`.

- `CartIconWidget` [DUMB]:
  + Box Style: `relative p-2 rounded-full text-gray-600 bg-gray-50 border border-gray-200`. Badge số lượng: `absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 bg-red-500 rounded-full flex items-center justify-center border-2 border-white`.
  + Typography: Icon `text-xl`. Badge số lượng: `text-[10px] font-bold text-white`.
  + Trạng thái tương tác: `hover:bg-gray-100 hover:text-blue-600 cursor-pointer transition-all`.

- `MainContent` [DUMB]:
  + Box Style: `w-full bg-transparent flex flex-col gap-6`.

- `GlobalFooter` [DUMB]:
  + Box Style: `bg-white w-full`.

- `FooterColumnContact`, `FooterColumnPolicies`, `FooterColumnApps` [DUMB]:
  + Box Style: `flex flex-col gap-3 md:gap-4`.
  + Typography: Tiêu đề `text-base font-bold text-gray-900 uppercase tracking-wide`. Link/Nội dung `text-sm text-gray-600`.
  + Trạng thái tương tác (Link): `hover:text-blue-600 hover:underline transition-all`.

3. RÀNG BUỘC MÀU SẮC (COLOR CONSTRAINTS):
- Màu chủ đạo (Primary / Brand): `bg-blue-600`, `text-blue-600`, `focus:ring-blue-500`, `hover:bg-blue-700`.
- Màu thông báo / Nổi bật (Badge/Alert): `bg-red-500`.
- Màu nền hệ thống (Backgrounds): `bg-gray-50` (Nền trang), `bg-white` (Nền Component nổi), `bg-gray-100` (Nền Input).
- Màu chữ (Text Colors): `text-gray-900` (Tiêu đề chính), `text-gray-700` (Chữ cơ bản), `text-gray-600` / `text-gray-500` (Chữ phụ/Placeholder).
- Màu viền (Borders): `border-gray-200`, `border-gray-300`.

4. MOCK DATA (DỮ LIỆU HIỂN THỊ):
- `Logo`: "TechBite"
- `SearchInput`: "Nhập tên laptop, điện thoại cần tìm..."
- `SearchSuggestions`: ["Laptop Gaming Acer Nitro 5", "iPhone 15 Pro Max 256GB VN/A", "Bàn phím cơ Logitech G Pro"]
- `LoginButton`: "Đăng nhập"
- `CartIconWidget`: Số lượng = "3"
- `FooterColumnContact`:
  + Tiêu đề: "Thông tin liên hệ"
  + Nội dung: "Hotline: 1900 6789", "Email: cskh@techbite.vn", "Địa chỉ: Toà nhà Bitexco, Q.1, TP.HCM"
- `FooterColumnPolicies`:
  + Tiêu đề: "Chính sách"
  + Nội dung: "Chính sách bảo hành", "Điều khoản dịch vụ", "Chính sách bảo mật thông tin"
- `FooterColumnApps`:
  + Tiêu đề: "Tại ứng dụng"
  + Nội dung: "Tải trên App Store", "Tải trên Google Play"
