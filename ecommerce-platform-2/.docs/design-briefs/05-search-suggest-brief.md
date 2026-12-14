## 1. HỆ THỐNG LƯỚI & BỐ CỤC (LAYOUT SYSTEM)

- **Search Container:** 
  - Vị trí: Đặt trong `Header`, sử dụng `relative` để làm gốc cho Dropdown kết quả.
  - Kích thước: `w-full max-w-[400px] hidden md:block` (Ẩn trên mobile hoặc tích hợp vào Menu di động).
- **Search Input Group:**
  - Cấu trúc: Flexbox chứa Icon tìm kiếm (Left), Input text (Center) và Clear button (Right).
  - Class: `relative flex items-center`.
- **Dropdown Result:**
  - Vị trí: `absolute top-[calc(100%+8px)] left-0 right-0 z-[100]`.
  - Kích thước: `min-w-full max-h-[480px] overflow-y-auto`.
- **Search Results List:**
  - Bố cục: `flex flex-col p-2 gap-1`.

## 2. ĐẶC TẢ COMPONENT (COMPONENT SPECS)

- **`SearchInput`**
  - **Box Style:** `rounded-full border border-gray-200 bg-gray-50 px-10 py-2 w-full transition-all focus-within:ring-2 focus-within:ring-[#ff8c42] focus-within:bg-white focus-within:border-transparent`.
  - **Typography:** `text-sm text-gray-700 placeholder:text-gray-400`.
  - **Icon Search:** `absolute left-3.5 text-gray-400 w-4 h-4`.

- **`SearchSuggestDropdown`**
  - **Box Style:** `bg-white border border-gray-100 shadow-[0_20px_50px_rgba(0,0,0,0.15)] rounded-2xl`.
  - **Empty State:** `flex flex-col items-center justify-center py-10 px-4 text-center`. Icon buồn hoặc kính lúp + text "Không tìm thấy kết quả".

- **`SearchProductItem`**
  - **Box Style:** `flex items-center gap-4 p-2.5 rounded-xl cursor-pointer hover:bg-orange-50 transition-all group`.
  - **ProductImage:** `w-14 h-14 rounded-lg object-cover bg-gray-100 flex-shrink-0`.
  - **Typography:** 
    - Tên: `text-sm font-bold text-gray-900 line-clamp-1 group-hover:text-[#ff8c42]`.
    - Giá: `text-xs font-black text-[#ff8c42]`.
  - **Interactive:** Khi hover vào Item, background chuyển sang màu cam nhạt, tên sản phẩm đổi sang màu cam đậm.

- **`SearchSeeAllButton`**
  - **Box Style:** `w-full mt-2 py-3 text-center text-xs font-extrabold uppercase tracking-widest text-white bg-[#ff8c42] rounded-xl hover:bg-[#e67e3a] transition-all`.

## 3. RÀNG BUỘC MÀU SẮC (COLOR CONSTRAINTS)

- **Màu thương hiệu (Primary):** `#ff8c42` (Dùng cho Nút CTA, Giá tiền, Trạng thái Active).
- **Màu bổ trợ (Accent):** `#A63D40` (Dùng cho Badge giảm giá trong gợi ý nếu có).
- **Màu nền (Surface):** 
  - Dropdown: `bg-white`.
  - Input Default: `bg-gray-50`.
  - Item Hover: `bg-orange-50` (Màu cam cực nhạt).
- **Màu viền (Border):** `border-gray-100` (Dropdown), `border-gray-200` (Input).

## 4. MOCK DATA (DỮ LIỆU HIỂN THỊ)

- **Query mẫu:** "Khô"
- **Results (Tối đa 5 sản phẩm):**
  1. **Tên:** Khô Gà Lá Chanh Xé Cay Loại 1
     - **Giá:** 45.000 đ
     - **Ảnh:** `https://images.unsplash.com/photo-1585238342024-78d387f4a707?auto=format&fit=crop&q=80&w=200`
  2. **Tên:** Khô Bò Miền Tây Sợi Mềm
     - **Giá:** 85.000 đ
     - **Ảnh:** `https://images.unsplash.com/photo-1593345156641-65f02c088325?auto=format&fit=crop&q=80&w=200`
  3. **Tên:** Cơm Cháy Siêu Chà Bông
     - **Giá:** 25.000 đ
     - **Ảnh:** `https://images.unsplash.com/photo-1512058560366-cd2429598aee?auto=format&fit=crop&q=80&w=200`
  4. **Tên:** Mực Hấp Nước Dừa Xé Sợi
     - **Giá:** 65.000 đ
     - **Ảnh:** `https://images.unsplash.com/photo-1551028461-1313466f368c?auto=format&fit=crop&q=80&w=200`
  5. **Tên:** Khoai Tây Chiên Vị Phô Mai
     - **Giá:** 20.000 đ
     - **Ảnh:** `https://images.unsplash.com/photo-1518013031184-414e86e39ed6?auto=format&fit=crop&q=80&w=200`
