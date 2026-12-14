## 1. HỆ THỐNG LƯỚI & BỐ CỤC (LAYOUT SYSTEM)

- **Root Container:** `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-screen bg-white`
- **Global Spacing:** Các Section chính cách nhau `py-10 md:py-16`, các thành phần trong section cách nhau `gap-8`.
- **HeroBanner Section:** 
  - Giao diện chung: `flex flex-col-reverse md:flex-row items-center justify-between gap-8`
- **CategorySection:**
  - Mobile: Lưới 2 cột `grid grid-cols-2 gap-4`
  - Desktop: Lưới 4 cột `md:grid-cols-4 gap-6`
- **FeaturedMenu Section:**
  - Mobile: Lưới 2 cột `grid grid-cols-2 gap-4`
  - Desktop: Lưới 4 cột `md:grid-cols-4 gap-6 lg:gap-8`
- **SocialProofBanner:** 
  - Flexbox căn giữa `flex items-center justify-center gap-2 py-4`

## 2. ĐẶC TẢ COMPONENT (COMPONENT SPECS)

- **`HeroBanner`**
  - **Box Style:** Background nhạt/Image blend tĩnh, bo góc `rounded-2xl`, không viền, `overflow-hidden`.
  - **Typography:** Tiêu đề `text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900`, Sub-title `text-base md:text-lg text-gray-600 mt-4`.
  - **Button:** `rounded-full px-8 py-3 font-bold transition-all hover:scale-105 hover:shadow-lg`.

- **`CategoryCard`**
  - **Box Style:** Container vuông vắn hoặc hình chữ nhật bo góc `rounded-2xl`, viền mỏng `border border-gray-100`, bóng nhạt `shadow-sm bg-white`.
  - **Typography:** `text-sm md:text-base font-semibold text-gray-800 text-center mt-3`.
  - **Interactive State:** `cursor-pointer hover:-translate-y-1 hover:shadow-md hover:border-[#ff8c42] transition-all duration-200`.

- **`ProductCard`**
  - **Box Style:** Hình chữ nhật đứng, bo góc lớn `rounded-2xl`, nền trắng `bg-white`, bóng đổ `shadow-sm`, viền mỏng `border border-gray-100`, `overflow-hidden`. Ảnh cover tỉ lệ 1:1 `aspect-square object-cover w-full`.
  - **Typography:** Tên món: `text-base font-bold text-gray-900 line-clamp-2`. Giá tiền: `text-lg font-extrabold`.
  - **Interactive State:** `cursor-pointer group hover:-translate-y-1 hover:shadow-xl transition-all duration-300`. Nút thêm vào giỏ: `hover:scale-110 active:scale-95 transition-transform`.

- **`SocialProofBanner`**
  - **Box Style:** Dải băng mỏng, bo góc `rounded-xl`, nền nhẹ `bg-orange-50` hoặc `bg-gray-50`.
  - **Typography:** `text-sm font-medium text-gray-700`.

## 3. RÀNG BUỘC MÀU SẮC (COLOR CONSTRAINTS)

*Lưu ý: Sử dụng mã HEX dạng class Arbitrary của Tailwind theo đúng yêu cầu nhận diện thương hiệu.*

- **Màu chủ đạo (Primary / Action):** 
  - Nền nút / Icon bật: `bg-[#ff8c42]`
  - Chữ nổi bật: `text-[#ff8c42]`
  - Viền khi hover: `border-[#ff8c42]`
- **Màu phụ đạo (Secondary / Badge):** 
  - Huy hiệu Sale / Hot: `bg-[#A63D40]`
  - Chữ cảnh báo/Giảm giá: `text-[#A63D40]`
- **Màu nền (Backgrounds):** Trắng `bg-white`, Xám nhạt `bg-gray-50`, Nền Text Input `bg-gray-100`.
- **Màu chữ (Text):** Tiêu đề chính `text-gray-900`, Nội dung phụ `text-gray-500` hoặc `text-gray-600`.

## 4. MOCK DATA (DỮ LIỆU HIỂN THỊ)

- **HeroBanner:**
  - Tiêu đề: "Nạp Năng Lượng - Code Phê Hơn"
  - Subtitle: "Combo Thức Khuya giảm giá 20% từ 22h - 2h sáng."
  - Nút CTA: "Mua Ngay"
  - Hình đại diện: `https://images.unsplash.com/photo-1513442542250-854d436a73f2?auto=format&fit=crop&q=80&w=800` (Hình mâm đồ ăn fast food)

- **SocialProofBanner:**
  - Nội dung: "🔥 Hơn 500+ anh em dev đã nạp năng lượng tại đây!"

- **Categories:**
  1. Đồ Ăn Vặt (Icon Hamburger/Fries)
  2. Nước Uống (Icon Cup)
  3. Trái Cây Tô (Icon Apple)
  4. Combo Deadline (Icon Fire/Laptop)

- **Featured Products (Mẫu 2 đại diện):**
  - **Item 1:**
    - Tên: Khô Gà Lá Chanh Xé Cay
    - Giá: 45.000 đ
    - Badge: "Bestseller"
    - Ảnh: `https://images.unsplash.com/photo-1585238342024-78d387f4a707?auto=format&fit=crop&q=80&w=400`
  - **Item 2:**
    - Tên: Trà Sữa Oolong Nướng Full Topping
    - Giá: 35.000 đ
    - Badge: "-20%"
    - Ảnh: `https://images.unsplash.com/photo-1558857563-b37102e99e00?auto=format&fit=crop&q=80&w=400`
