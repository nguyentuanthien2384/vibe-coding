1. HỆ THỐNG LƯỚI & KHUNG HIỂN THỊ (LAYOUT & VIEWPORT):
- RÀNG BUỘC VIEWPORT (BẮT BUỘC): Lấy kích thước của trang chủ đọc từ file `01-home-brief.md`
- Nền web là giao diện trang chủ đọc từ file `01-home-brief.md`

- CẤU TRÚC DRAWER: 
  + Overlay: Dùng `fixed inset-0 z-40 bg-black/40 backdrop-blur-sm` phủ lên toàn bộ nền Desktop đó.
  + Panel Giỏ Hàng: Nằm đè lên Overlay, ghim sát mép phải màn hình bằng `fixed right-0 top-0 bottom-0 z-50`. Chiều rộng `w-full max-w-md` (448px) và cao `h-screen`. Khung này chứa toàn bộ nội dung giỏ hàng bên trong.
- Khoảng cách nội bộ Drawer: Padding mặc định `p-6`, gap `gap-4`.

2. ĐẶC TẢ COMPONENT (COMPONENT SPECS):
- `CartDrawerOverlay` [DUMB]:
  - Box Style: Lớp phủ `fixed inset-0 z-40 bg-black/40 backdrop-blur-sm`.
  - Trạng thái tương tác: Mờ dần hoặc hiện dần với `transition-opacity duration-300`.

- `CartDrawerPanel` [DUMB]:
  - Box Style: Khung ngăn kéo `fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-white shadow-2xl`.
  - Trạng thái tương tác: Trượt ngang từ lề phải `transition-transform duration-300 translate-x-0` (mở), `translate-x-full` (đóng).

- `CartHeader` [DUMB]:
  - Box Style: Đường gạch dưới `p-6 border-b border-gray-100`.
  - Typography: Font dày nổi bật `text-xl font-bold text-gray-900 tracking-tight`.

- `CartItemList` [DUMB]:
  - Box Style: Cuộn theo trục y `flex-1 p-6 overflow-y-auto space-y-6`.

- `CartItem` [DUMB]:
  - Box Style: Flex hàng ngang dọc `flex items-start gap-4`. Hình Thumbnail vuông bo góc `w-20 h-20 rounded-xl object-cover border border-gray-100`.
  - Typography: Tên SP `text-base font-medium text-gray-900 line-clamp-2`, Giá `text-sm font-semibold text-gray-900`.

- `QuantitySelector` [DUMB]:
  - Box Style: Viền ngoài khung `flex items-center border border-gray-200 rounded-lg`. Khối nút `w-8 h-8 flex items-center justify-center`.
  - Typography: Số đếm `text-sm font-medium w-6 text-center`.
  - Trạng thái tương tác: `hover:bg-gray-50 active:bg-gray-100 transition-colors disabled:opacity-50`.

- `RemoveButton` [DUMB]:
  - Typography: Icon/Text kích thước nhỏ `text-sm font-medium text-gray-400`.
  - Trạng thái tương tác: Hiện đỏ khi trỏ chuột `hover:text-red-500 transition-colors`.

- `CartSummaryFooter` [DUMB]:
  - Box Style: Nền có độ mờ nhẹ làm nổi lề dưới `p-6 border-t border-gray-100 bg-white/90 backdrop-blur-md space-y-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]`.

- `CheckoutButton` [DUMB]:
  - Box Style: Nút viền bo lớn ấn tượng `w-full py-4 rounded-xl shadow-md`.
  - Typography: Text nổi bật `text-white text-base font-bold tracking-wide uppercase`.
  - Trạng thái tương tác: Nảy lên khi hover `hover:-translate-y-1 hover:shadow-lg active:translate-y-0 transition-all duration-200`.

3. RÀNG BUỘC MÀU SẮC (COLOR CONSTRAINTS):
- Tối nền và làm mờ (Overlay): `bg-black/50 backdrop-blur-sm`.
- Nút "Thanh Toán" (CTA BẮT BUỘC): Màu cam rực rỡ `bg-orange-600`, hover: `hover:bg-orange-700`.
- Nhấn mạnh vận chuyển "Miễn phí": Xanh lá `text-green-600`.
- Nút phụ (Xóa, Đóng, Chỉnh số lượng): Xám trung tính `text-gray-400` / `text-gray-500` / Giao diện hover tắt `hover:bg-gray-100`.
- Chữ chính (Tiêu đề, Giá, Tổng Tiền): Đen hoặc Xám đậm `text-gray-900`.
- Viền (Border): Phân cách xám siêu nhạt mềm mại `border-gray-100` hoặc `border-gray-200`.

4. MOCK DATA (DỮ LIỆU HIỂN THỊ):
- Sản phẩm mẫu 1: Tên "Tai nghe chống ồn Sony WH-1000XM5", Giá "7.990.000 đ", Hình `https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&q=80&w=150&h=150`.
- Sản phẩm mẫu 2: Tên "Bàn phím cơ không dây Keychron Q1 Pro", Giá "4.500.000 đ", Hình `https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&q=80&w=150&h=150`.
- Cước giao hàng: "Miễn phí".
- Tạm tính: "12.490.000 đ".
- Tổng tiền: "12.490.000 đ".
