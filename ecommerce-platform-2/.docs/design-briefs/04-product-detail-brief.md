# Đặc tả Thiết kế: Trang Chi Tiết Sản Phẩm (Machine-to-Machine Brief)

## 1. HỆ THỐNG LƯỚI & BỐ CỤC (LAYOUT SYSTEM)
- **Root Layout:** `max-w-7xl mx-auto px-4 py-8 md:px-8 md:py-12 min-h-screen` (Khoảng trống rộng, ưu tiên whitespace tạo cảm giác sạch sẽ, cao cấp).
- **ProductTopSection (Khối thông tin chính):** Layout 2 cột phân chia dọc theo CSS Grid: Màn hình Desktop `grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16`, màn hình Mobile `flex flex-col gap-8`.
- **Cột trái (ProductLeftColumn):** Chiếm không gian 1 nửa layout (`col-span-1`). Chứa tiêu đề và nhóm hình ảnh. Nằm cố định hoặc dính (sticky) để hỗ trợ cuộn tốt trên desktop nếu cần.
- **Cột phải (ProductRightColumn):** Chiếm không gian 1 nửa layout (`col-span-1`). Chứa phần giá cả, mô tả ngắn và khối nút hành động Mua hàng.
- **Khối mô tả & Liên quan (ProductBottomSection):** Chạy full width lưới layout (`max-w-7xl`). Nằm cách khối thông tin chính phía trên khung viền `mt-16 md:mt-24 flex flex-col gap-16 md:gap-24`.
- **Lưới sản phẩm liên quan (Related Grid):** Layout của 4 thẻ sản phẩm dạng lưới: `grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6`.

## 2. ĐẶC TẢ COMPONENT (COMPONENT SPECS)

* **ProductTitle [DUMB]** (Đặt trên đầu cột trái theo Idea)
  - Box Style: `mb-6 md:mb-8`
  - Typography: Tên sản phẩm hiển thị cực lớn, thu hút ánh nhìn: `text-3xl md:text-4xl lg:text-5xl font-extrabold text-gray-900 tracking-tight leading-snug`.

* **ProductGallery [DUMB]** (Cột trái)
  - **Ảnh chính (Main Thumbnail):** Container bọc ngoài: `w-full aspect-square md:aspect-[4/3] rounded-3xl overflow-hidden bg-gray-50 shadow-sm`. Hình ảnh hiển thị: `w-full h-full object-cover`.
  - **Dải ảnh nhỏ (Gallery List):** Nằm gọn bên dưới: `flex gap-3 md:gap-4 mt-4 overflow-x-auto pb-2 scrollbar-hide snap-x`.
  - **Ảnh thu nhỏ (Thumbnail Item):** Từng mục: `w-20 md:w-24 aspect-square rounded-2xl overflow-hidden bg-gray-100 cursor-pointer snap-start transition-all duration-200 border-2`. Nếu được chọn (active): `border-[#ff8c42] opacity-100`. Không chọn: `border-transparent opacity-60 hover:opacity-100 hover:border-gray-200`.

* **ProductPricing [DUMB]** (Cột phải)
  - Box Style: `flex flex-wrap items-end gap-3 mb-6 pb-6 border-b border-gray-100/80`
  - Typography (Giá ưu đãi): `text-4xl font-black text-[#ff8c42]`.
  - Typography (Giá gạch bỏ): `text-xl font-medium text-gray-400 line-through mb-1.5`.
  - Typography (Nhãn giảm giá/Badge): `relative transform -translate-y-1 bg-[#A63D40] px-3 py-1.5 rounded-lg text-white text-[13px] font-bold uppercase tracking-wider`.

* **ProductShortDesc [DUMB]** (Cột phải)
  - Box Style: `mb-10 text-base md:text-lg text-gray-600 leading-relaxed font-medium`
  - Nội dung có màu nhạt hơn để không lấn át giá và nút CTA.

* **ProductActions [DUMB]** (Cột phải)
  - Box Style: `flex flex-col sm:flex-row gap-4 mb-8`
  - **AddToCartButton:** Hộp chứa `flex flex-1 py-4 md:py-5 px-6 rounded-2xl bg-[#ff8c42] justify-center items-center gap-3 shadow-[0_8px_20px_rgba(255,140,66,0.3)] hover:bg-[#e07530] hover:-translate-y-1 transition-all duration-300 cursor-pointer active:-translate-y-0`. Chữ hiển thị  `text-white font-bold text-lg tracking-wide`.
  - **BuyNowButton:** Hộp chứa `flex flex-1 py-4 md:py-5 px-6 rounded-2xl bg-gray-900 justify-center items-center gap-3 shadow-md hover:bg-gray-800 hover:-translate-y-1 transition-all duration-300 cursor-pointer`. Chữ hiển thị `text-white font-bold text-lg tracking-wide`.
  
* **ProductLongDesc [DUMB]** (Bottom Section)
  - Box Style: `bg-white p-8 md:p-12 lg:p-16 rounded-[2rem] border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.02)] w-full block max-w-4xl mx-auto`
  - Typography Tiêu đề: `text-2xl md:text-3xl font-bold text-gray-900 mb-6 md:mb-8`.
  - Typography Nội dung văn bản `text-gray-600 leading-loose text-lg`.

* **RelatedProducts [DUMB]** (Bottom Section)
  - Box Style: Khối lớn nằm full layout.
  - Typography Tiêu đề block: `text-2xl md:text-3xl font-extrabold text-gray-900 mb-8 md:mb-10`.
  - Sử dụng lại cấu trúc của `ProductCard` tái sử dụng, tương tự trang danh sách.

## 3. RÀNG BUỘC MÀU SẮC (COLOR CONSTRAINTS)
- **Nền chính/Khối nền:** Sử dụng `bg-white` để làm nền, giúp món ăn nổi bật lên một cách trong trẻo nhất. Tránh lạm dụng đổ bóng quá đen.
- **Màu Tương tác chính (Call-to-Action):** BẮT BUỘC dùng mã màu Cam Nhấn `bg-[#ff8c42]` cho Nhẫn hiệu, viền active, icon, nút Thêm vào giỏ. Trạng thái hover có thể tăng sắc diện lên `bg-[#e07530]`. 
- **Màu Báo hiệu (Khuyến mãi, Badge):** BẮT BUỘC sử dụng đỏ mận `bg-[#A63D40]`, `text-[#A63D40]` để kích thích thị giác mua sắm.
- **Border, divider:** Tối giản bằng các vạch kẻ `border-gray-100` hoặc mờ hơn `border-gray-50`.
- **Màu Text:** Bám vào chuẩn trắng đen: Headline báo `text-gray-900`, Body Text dùng `text-gray-600` mượt mà, ghi chú mờ dùng `text-gray-400`.

## 4. MOCK DATA (DỮ LIỆU HIỂN THỊ TẠM TÍNH)

- **Hình ảnh đại diện (Main Image):**
  - Tỷ lệ vuông vức, lấy chủ đề Cà phê sang trọng.
  - Ảnh: `https://images.unsplash.com/photo-1572442388796-11668a67e53d?q=80&w=1840&auto=format&fit=crop`
- **Ảnh phụ Thư viện (Gallery List):**
  - Ảnh 1 (đang hiển thị / Active): `https://images.unsplash.com/photo-1572442388796-11668a67e53d?q=80&w=1840&auto=format&fit=crop`
  - Ảnh 2: `https://images.unsplash.com/photo-1497935586351-b67a49e012bf?q=80&w=1471&auto=format&fit=crop`
  - Ảnh 3: `https://images.unsplash.com/photo-1507133750050-4aef114fa9b0?q=80&w=1470&auto=format&fit=crop`
  - Ảnh 4: `https://images.unsplash.com/photo-1521127027582-8bc115b801a2?q=80&w=1470&auto=format&fit=crop`
- **Thông tin Định danh:**
  - Tên món ăn: "Cà Phê Cold Brew Trái Cây Nhiệt Đới Size L (Special Spring Edition)"
- **Thông tin Giá Tiền:**
  - Giá món ăn: "65.000 đ"
  - Giá gốc: "85.000 đ"
  - Nhãn đỏ góc: "-23% ĐẶC BIỆT"
- **Mô tả ngắn (Short Description):**
  - "Với kỹ thuật ủ lạnh 24 giờ đánh thức từng tầng hương cà phê Arabica thượng hạng, quyện cùng chiết xuất trái cam ép yuzu tự nhiên tươi mát."
- **Nội dung Nút bấm (Buttons):**
  - Nút Phụ (Màu Cam): "Thêm vào giỏ"
  - Nút Chính (Màu Đen): "Mua ngay lập tức"
- **Sản phẩm liên quan:** "Thực khách khác cũng chọn"
  - (Kế thừa card ngẫu nhiên từ Product List)
