# Đặc tả Thiết kế: Trang Danh sách sản phẩm (Machine-to-Machine Brief)

## 1. HỆ THỐNG LƯỚI & BỐ CỤC (LAYOUT SYSTEM)
- **Root Layout:** `max-w-7xl mx-auto min-h-screen px-4 py-8 md:px-8` (Giữ vùng an toàn 2 bên lưới màn hình, ưu tiên whitespace rộng rãi, thoáng).
- **Header Banner Container:** Cấu trúc khối block ngang `w-full h-48 md:h-80 overflow-hidden mb-12`.
- **Main Layout Grid:** Bọc toàn bộ Nội dung (Sidebar + Product List), sử dụng CSS Grid: Desktop `grid grid-cols-1 lg:grid-cols-4 gap-8`, Mobile `flex flex-col gap-6`.
- **Sidebar (FilterSidebar):** Chiếm 1 cột trên giao diện Desktop `col-span-1`.
- **Thành phần chính (CatalogMain):** Vùng danh sách chiếm 3 cột còn lại `col-span-3 flex flex-col gap-6`. Nếu đóng Sidebar thì chuyển sang `col-span-4`.
- **Lưới sản phẩm (ProductGrid):** Lưới các thẻ nằm trong CatalogMain: `grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6`.

## 2. ĐẶC TẢ COMPONENT (COMPONENT SPECS)

* **HeaderBanner [DUMB]**
  - Box Style: `relative rounded-2xl shadow-sm object-cover bg-gray-100`
  - Typography: Không chữ, dùng trọn ảnh làm điểm nhấn thị giác.
  - Tương tác: Đứng yên tĩnh.

* **ProductCatalogLayout [DUMB]**
  - Box Style: Component bao bọc tàng hình, không style, đóng vai trò Container Layout.

* **FilterSidebar [DUMB]**
  - Box Style: `bg-white p-6 rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.04)] border border-gray-100 lg:sticky lg:top-8`
  - Typography: Tiêu đề bộ lọc `text-lg font-bold text-gray-900 tracking-tight mb-6`
  - Tương tác: Khối cố định sticky khi cuộn trang.

* **FilterCategory [DUMB]**
  - Box Style: `flex flex-col gap-3 mt-4` (Checkbox group).
  - Typography: Tên danh mục `text-sm text-gray-700 cursor-pointer font-medium`. Số lượng phía sau `text-xs text-gray-400`.
  - Tương tác: Hover chuột `hover:text-[#ff8c42] transition-colors`. Nút Checkbox Custom `accent-[#ff8c42] cursor-pointer`.

* **PriceRangeSlider [DUMB]**
  - Box Style: `mt-8 pt-6 border-t border-gray-100 flex flex-col gap-4`
  - Typography: Nhãn giá `text-sm font-semibold`. Số tiền hiển thị `text-sm font-bold text-[#ff8c42]`.
  - Tương tác: Kéo thả input range `accent-[#ff8c42] cursor-pointer`.

* **CatalogMain [DUMB]**
  - Box Style: Tự động lấp đầy flex block.

* **CatalogToolbar [DUMB]**
  - Box Style: `flex flex-wrap items-center justify-between pb-6 border-b border-gray-100`

* **SidebarToggleButton [DUMB]**
  - Box Style: `hidden lg:flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl bg-white shadow-sm`
  - Typography: `text-sm font-semibold text-gray-700`
  - Tương tác: `hover:bg-gray-50 hover:border-gray-300 hover:text-gray-900 transition-all active:-translate-y-px`

* **SortSelect [DUMB]**
  - Box Style: `px-4 py-2 bg-white border border-gray-200 rounded-xl outline-none shadow-sm cursor-pointer`
  - Typography: `text-sm font-semibold text-gray-700`
  - Tương tác: `hover:border-gray-300 focus:ring-2 focus:ring-[#ff8c42]/20 focus:border-[#ff8c42] transition-all`

* **ProductGrid [DUMB]**
  - Box Style: Layout Container (định nghĩa grid trong Main Layout).  

* **ProductCard [DUMB]**
  - Box Style: `group relative flex flex-col bg-white rounded-2xl border border-gray-100 p-3 overflow-hidden shadow-sm`
  - Box Thumbnail: `w-full aspect-[4/3] rounded-xl overflow-hidden bg-gray-50`
  - Typography: Tên món ăn `text-base font-bold text-gray-900 line-clamp-2 mt-4 leading-snug`. Giá bán `text-lg font-extrabold text-[#ff8c42] MT-1`. Giá cũ `text-sm font-medium text-gray-400 line-through ml-2`.
  - Tương tác Card: `hover:-translate-y-1.5 hover:shadow-[0_12px_30px_rgba(0,0,0,0.08)] hover:border-gray-200 transition-all duration-300`.
  - Tương tác Thumbnail: Ảnh ruột scale lên nhẹ nhàng khi hover vỏ card `group-hover:scale-105 transition-transform duration-500 cursor-pointer`.
  - Nút Mua (CTA): Box `w-full mt-4 py-3 rounded-xl bg-[#ff8c42] flex justify-center items-center gap-2`. Typography `text-white font-bold text-sm tracking-wide`. Hover CTA `hover:bg-[#e07530] hover:shadow-lg transition-colors cursor-pointer`.
  - Nhãn (Badge): Dùng Absolute `absolute top-5 left-5 bg-[#A63D40] px-3 py-1 rounded-full z-10`. Typography `text-[11px] font-bold text-white tracking-wider uppercase`.

* **Pagination [DUMB]**
  - Box Style: `flex flex-wrap items-center justify-center gap-2 mt-12 mb-8`
  - Typography: `text-sm font-semibold`
  - Tương tác: Khối nút vuông `w-10 h-10 flex items-center justify-center rounded-xl border border-gray-200 bg-white hover:border-[#ff8c42] hover:text-[#ff8c42] transition-all cursor-pointer`. Nút Active `bg-[#ff8c42] text-white border-[#ff8c42] shadow-md`.

## 3. RÀNG BUỘC MÀU SẮC (COLOR CONSTRAINTS)
- **Nền chính App:** Nền sạch sẽ màu trắng hoặc ám nhẹ để nhường sân cho sản phẩm: `bg-white` hoặc `bg-slate-50`. Các box thẻ khối nội dung bắt buộc phải là `bg-white`.
- **Màu CTA/Tương tác chính (Required from Idea):** BẮT BUỘC sử dụng mã màu Cam thương hiệu `bg-[#ff8c42]` (hoặc `text-[#ff8c42]`, `border-[#ff8c42]`, `accent-[#ff8c42]`). Khi hover có thể đậm màu hơn `hover:bg-[#e07530]`. KHÔNG thay thế bằng preset Tailwind.
- **Màu Khuyến mãi/Badge (Required from Idea):** BẮT BUỘC sử dụng mã màu Đỏ mận `bg-[#A63D40]`, (hoặc `text-[#A63D40]`). KHÔNG dùng preset Tailwind mặc định.
- **Màu Text cơ bản:** Áp dụng hệ gray của Tailwind: Tiêu đề là `text-gray-900`. Chữ phụ là `text-gray-500`. Thẻ mờ nhạt là `text-gray-400`.
- **Màu đường viền:** `border-gray-100` hoặc `border-gray-200` để chia tách layer mềm mỏng.

## 4. MOCK DATA (DỮ LIỆU HIỂN THỊ)

- **Số lượng tổng quát Toolbar:** "Hiển thị 1 - 16 trong tổng số 128 món ăn"
- **Banner Header Placeholder (Ngang):** `https://images.unsplash.com/photo-1544148103-0773bf10d330?q=80&w=2670&auto=format&fit=crop`
- **Bộ dữ liệu Filter Sidebar:**
  - Danh mục: "Cà phê & Đồ uống lạnh" (42), "Trà trái cây nhiệt đới" (18), "Bánh mặn & Snack" (25), "Combo Ăn trưa" (12).
  - Khoảng giá đang kéo: Giá thấp nhất "50.000 đ" chạy tuyến tính đến Giá cao nhất "500.000 đ".
- **Product Card 01 - Combo giảm giá:** 
  - Ảnh minh hoạ: `https://images.unsplash.com/photo-1493770348161-369560ae357d?q=80&w=1470&auto=format&fit=crop`
  - Tên món ăn: "Trưa Vui Vẻ: Gà Nướng Mật Ong & Cà Phê Trái Cây Sốt Lạnh"
  - Giá bán: "85.000đ" - Giá bị gạch 1 bên: "115.000đ".
  - Badge nhãn dán góc: `GIẢM 25%`
- **Product Card 02 - Hàng cực hot:**
  - Ảnh minh hoạ: `https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=1530&auto=format&fit=crop`
  - Tên món ăn: "Burger Bò Úc Nướng Than Thượng Hạng Kèm Sốt Phô Mai"
  - Giá bán: "120.000đ" - Không có giá gạch bỏ.
  - Badge nhãn dán góc: `BÁN CHẠY`
- **Nút Mua Hàng:** Text hiển thị "Thêm vào giỏ"
- **Sort Dropdown Options:** Hiển thị mặc định chữ "Mới cập nhật", những option xổ xuống bao gồm: "Nổi bật nhất", "Giá: Thấp đến Cao", "Giá: Cao đến Thấp", "Đánh giá cao".
