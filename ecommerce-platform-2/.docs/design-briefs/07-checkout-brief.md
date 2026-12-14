# Đặc tả Thiết kế: Trang Thanh Toán (Machine-to-Machine Brief)

## 1. HỆ THỐNG LƯỚI & BỐ CỤC (LAYOUT SYSTEM)
- **Root Layout:** `max-w-7xl mx-auto px-4 py-8 md:px-8 md:py-12 min-h-screen bg-gray-50` (Nền xám nhạt để các khối nội dung trắng nổi bật).
- **CheckoutLayout:** Lưới chia 2 cột chính trên Desktop: `grid grid-cols-1 lg:grid-cols-12 gap-8`, Mobile: `flex flex-col gap-6`.
- **Cột trái (CheckoutLeftColumn):** Chiếm `lg:col-span-7` hoặc `lg:col-span-8`. Chứa các form thông tin khách hàng.
- **Cột phải (CheckoutRightColumn):** Chiếm `lg:col-span-5` hoặc `lg:col-span-4`. Chứa tóm tắt đơn hàng, có thể dùng `sticky top-8` để luôn hiển thị khi cuộn trang dài.
- **Spacing:** Sử dụng gap lớn giữa các khối (`gap-8`) và padding trong các card (`p-6 md:p-8`) để tạo cảm giác thoáng đãng.

## 2. ĐẶC TẢ COMPONENT (COMPONENT SPECS)

* **Form Cards (Khối thông tin bên trái)**
  - Box Style: `bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100 mb-6`.
  - Typography Tiêu đề khối: `text-xl font-bold text-gray-900 mb-6 flex items-center gap-3`.
  - Input Fields: `w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#ff8c42] focus:ring-2 focus:ring-[#ff8c42]/20 transition-all outline-none bg-gray-50/50`.

* **ShippingMethodSelector [DUMB]**
  - Grid: `grid grid-cols-1 md:grid-cols-2 gap-4`.
  - Item Style: `relative p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col gap-1`.
  - State (Selected): `border-[#ff8c42] bg-[#ff8c42]/5`.
  - State (Unselected): `border-gray-100 hover:border-gray-200 bg-white`.

* **OrderSummaryMiniCart [DUMB] (Cột phải)**
  - Item Style: `flex gap-4 py-4 border-b border-gray-50 last:border-0`.
  - Image: `w-16 h-16 rounded-xl object-cover bg-gray-100`.
  - Info: `flex-1 flex flex-col justify-between`. Tên sản phẩm dùng `text-sm font-medium line-clamp-1`.

* **PricingBreakdown [DUMB] (Cột phải)**
  - Box Style: `space-y-3 py-6`.
  - Row Style: `flex justify-between text-gray-600`.
  - Total Row: `pt-6 border-t border-gray-100 mt-3 flex justify-between items-center`.
  - Typography Tổng cộng: `text-2xl font-black text-red-600`.

* **PaymentMethodSelector [DUMB]**
  - Layout: `flex flex-col gap-3`.
  - Option: `flex items-center gap-4 p-4 rounded-2xl border border-gray-100 cursor-pointer hover:bg-gray-50 transition-all`.
  - Icon: Sử dụng icon minh họa cho COD và QR Code.

* **SubmitOrderButton [DUMB]**
  - Style: `w-full py-4 bg-[#ff8c42] text-white font-extrabold text-lg rounded-2xl shadow-[0_8px_20px_rgba(255,140,66,0.3)] hover:bg-[#e07530] transition-all transform hover:-translate-y-1 active:translate-y-0 mt-6`.

* **Modals (QR Code / COD)**
  - Backdrop: `fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4`.
  - Modal Content: `bg-white rounded-[2.5rem] p-8 md:p-10 max-w-md w-full shadow-2xl text-center`.
  - QR Code Container: `bg-gray-50 p-6 rounded-3xl mb-6 inline-block mx-auto`.

## 3. RÀNG BUỘC MÀU SẮC (COLOR CONSTRAINTS)
- **Primary Accent:** `bg-[#ff8c42]` (Cam thương hiệu) dùng cho nút Thanh toán, các border active và icon quan trọng.
- **Critical Status:** `text-red-600` dùng cho Tổng tiền đơn hàng.
- **Discount/Badge:** `bg-[#A63D40]` (Đỏ mận) dùng cho nhãn giảm giá (nếu có hiển thị ở mini cart).
- **Backgrounds:** `bg-gray-50` (Trang), `bg-white` (Cards), `bg-gray-100` (Dividers/Placeholders).
- **Typography:** `text-gray-900` (Tiêu đề), `text-gray-600` (Nội dung), `text-gray-400` (Ghi chú).

## 4. MOCK DATA (DỮ LIỆU HIỂN THỊ TẠM TÍNH)

- **Sản phẩm trong giỏ (Mini Cart):**
  - Item 1: "Cà Phê Cold Brew Trái Cây", Qty: 2, Price: "130.000 đ", Image: `https://images.unsplash.com/photo-1572442388796-11668a67e53d?q=80&w=150&auto=format&fit=crop`.
  - Item 2: "Bánh Croissant Bơ Tỏi", Qty: 1, Price: "45.000 đ", Image: `https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=150&auto=format&fit=crop`.
- **Phí vận chuyển:**
  - Standard: "Giao hàng tiêu chuẩn", Price: "20.000 đ", Time: "2-3 ngày".
  - Express: "Giao hàng hỏa tốc", Price: "50.000 đ", Time: "30-60 phút".
- **QR Code Content:**
  - Image: `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=TechBiteOrder123`
  - Countdown: "05:00"
