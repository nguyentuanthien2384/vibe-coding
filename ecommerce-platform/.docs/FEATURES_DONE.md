## [2026-08-04] Hoàn thành UI Trang chủ (Home Page) TechBite
- Cài đặt cấu trúc Next.js App Router, TypeScript và Tailwind CSS v4 tại `app/frontend`.
- Dựng toàn bộ UI Trang chủ TechBite từ Stitch design spec (`Header`, `HeroBanner`, `CategoryRail`, `ProductCard`, `FeaturedProductsSection`, `SocialProofBanner`).
- Nâng cấp Responsive toàn diện cho Mobile/Tablet/Desktop, thêm Mobile Menu Drawer, Floating Bottom Nav Bar và khắc phục hoàn toàn lỗi hiển thị Banner.

## [2026-08-04] Hoàn thành UI Giỏ hàng trượt (Cart Drawer) TechBite
- Dựng UI Cart Drawer từ Stitch design spec & `02-cart-plan.md` với Zustand store (`useCartStore`).
- Thêm Toast Notification khi bấm thêm sản phẩm, đồng bộ badge số lượng tức thì lên Header/Mobile Nav và tối ưu hiệu ứng trượt 60fps chống giật scrollbar.

## [2026-08-06] Hoàn thành Backend API Module Home Page
- Tạo 3 NestJS modules (banners, categories, products) với đầy đủ Controller, Service, DTO, Interface.
- Endpoints: `GET /api/v1/banners`, `GET /api/v1/categories`, `GET /api/v1/products/featured` (phân trang).
- Global ValidationPipe, CORS, in-memory cache (TTL chuẩn theo plan), zero TypeScript errors.

## [2026-08-06] Kết nối Frontend → Backend (Loại bỏ Mock Data)
- Tạo `lib/api.ts` (base fetch wrapper, ISR revalidate 60s) và `lib/home.ts` (server-side fetchers).
- Chuyển `app/page.tsx` thành async Server Component gọi API thật, graceful fallback khi DB trống.
- Tạo `.env.local` với `NEXT_PUBLIC_API_URL=http://localhost:3001`.

## [2026-08-06] Database Seeding — Module Home Page
- Tạo `prisma/seed.ts` với 3 Banners, 5 Categories, 11 Products (đa dạng featured/stock/salePrice).
- Cài `@prisma/adapter-mariadb`, cập nhật `PrismaService` dùng driver adapter (Prisma 7 requirement).
- Script `npm run db:seed` chạy thành công, idempotent (tự xóa data cũ trước khi seed).

## [2026-08-06] Hoàn thành API Module Product List Page & Banner Seeding
- Viết 3 API endpoints: `GET /api/v1/products` (filter, sort, pagination), `GET /api/v1/products/filter-meta`, `GET /api/v1/products/:slug`.
- Cập nhật DTO, Interface, Service Caching MD5, Controller routing tối ưu chống trùng khớp slug.
- Seeding thêm 3 Promotion Banners cho trang Product List vào `prisma/seed.ts` và chạy `npm run db:seed` thành công.

## [2026-08-08] Hoàn thành UI Trang Product List & Tích hợp API Banner
- Tái cấu trúc UI trang Product List thành Async Server Component kết nối trực tiếp dữ liệu từ NestJS Backend API.
- Đồng bộ các trạng thái bộ lọc (danh mục, giá, tồn kho, sắp xếp, phân trang) lên URL Query Parameters.
- Tích hợp API Promotion Banners (`GET /api/v1/banners?type=PROMOTION_BANNER`) hiển thị Carousel banner khuyến mãi tương tác.

## [2026-08-08] Hoàn thành Logic Bộ Lọc Giá (Price Filter) & Danh Mục trong Product List
- Nâng cấp Backend (`products.service.ts`): Lọc theo giá bán thực tế (`salePrice ?? price`) và tính khoảng giá thực tế min/max của sản phẩm active.
- Hoàn thiện Frontend (`FilterPriceRange`): Tự động tạo Presets và Placeholder khoảng giá từ giá nhỏ nhất đến giá lớn nhất thực tế từ API. Bổ sung dòng hiển thị "Thực tế: min - max", ô nhập tùy chỉnh, validation và nút xóa lọc giá.
- Bổ sung số lượng sản phẩm hiển thị trực tiếp ngay bên cạnh tên tất cả các danh mục (bao gồm mục "Tất cả sản phẩm") trong bộ lọc (`FilterCategoryGroup`).
- Tối ưu hiệu ứng Active màu cam nổi bật cho tên danh mục (`text-orange-600 font-extrabold`), icon danh mục và badge đếm số lượng khi danh mục được chọn.
- Đồng bộ mượt mà với URL Query Parameters (`minPrice`, `maxPrice`, `category`) qua `useProductListNavigation`.

## [2026-08-08] Hoàn thành UI Trang Chi Tiết Sản Phẩm & Seeding Dữ Liệu Back-end
- Dựng UI trang Chi tiết sản phẩm (`app/products/[slug]/page.tsx`) dạng Async Server Component kết nối dữ liệu thật từ NestJS API (`GET /api/v1/products/:slug`).
- Tách các Client Component: `ProductGallery` (ảnh chính, badge discount %, gallery thumbnails), `ProductInfo` (tiêu đề, nhãn danh mục, đánh giá, nhãn còn hàng, khối giá tiền, bộ đếm `QuantityCounter`, nút bấm "Thêm vào giỏ" trượt + toast & "Mua ngay"), `ProductTabs` (Mô tả & Thông số thành phần) và `RelatedProducts` (tái sử dụng `ProductCard`).
- Khắc phục lỗi 404 & Gắn Link điều hướng: Bọc thẻ `Link` điều hướng sang `/products/[slug]` cho tất cả `ProductCard` & `ProductCardList`, hỗ trợ tra cứu slug/id/fallback trong Backend `products.service.ts`.
- Seeding Dữ liệu Back-end: Đã seed 15 sản phẩm phong phú đầy đủ mô tả chi tiết, giá bán, giá khuyến mãi, tồn kho và hình ảnh chất lượng cao vào DB MySQL.

## [2026-08-09] Hoàn thành Tính năng Tìm Kiếm Gợi Ý (Search Suggest) Full-stack
- Quy hoạch kỹ thuật & Thiết kế giao diện Stitch cho tính năng Search Suggest (Desktop/Mobile Header).
- Cập nhật Prisma Schema (`prisma/schema.prisma`): Bổ sung index `idx_product_active_name` & `idx_product_name` tối ưu tốc độ tìm kiếm theo tên món ăn.
- Xây dựng API Backend (`GET /api/v1/products/search-suggest`): Đặt route trước `/:slug`, hỗ trợ validation `SearchSuggestQueryDto` (tối thiểu 2 ký tự), phân trang limit, cache In-Memory / Redis 10 phút.
- Tích hợp Frontend (`useSearchSuggest` + `lib/search.ts`): Xử lý trọn vẹn 3 trạng thái **Loading** (Skeleton pulse), **Error** (UI thông báo lỗi), và **Success/Empty** (Gợi ý sản phẩm với highlight từ khóa `<mark>`, nút xem tất cả kết quả & đóng dropdown khi click out / nhấn Escape).

## [2026-08-09] Hoàn thành UI Module Auth & Profile (Đăng nhập, Đăng ký, Profile)
- Quy hoạch kỹ thuật Frontend (`06-auth-plan.md`), Thiết kế brief (`06-auth-brief.md`) và tạo/đồng bộ giao diện Stitch cho 3 màn hình Đăng nhập, Đăng ký, Hồ sơ cá nhân.
- Xây dựng hoàn chỉnh UI React/Next.js App Router (TypeScript, Tailwind CSS) phân tách rõ Server/Client Component, Smart/Dumb UI, validation realtime, hiệu ứng Stitch glow & Bento layout, đồng bộ Header/Footer và Toast feedback.

## [2026-08-09] Hoàn thành Tích hợp API Đăng ký tài khoản & Tự động đăng nhập (Bảo mật Cookie HttpOnly)
- Xây dựng Next.js Route Handler ([app/api/auth/register/route.ts](file:///d:/vibe_coding/ecommerce-platform/app/frontend/app/api/auth/register/route.ts)): Nhận request đăng ký từ Client, chuyển tiếp sang NestJS backend (`POST /api/v1/auth/register`), và thiết lập `accessToken` trực tiếp vào Cookie `HttpOnly` (`path=/`, `sameSite=lax`, `secure`) thông qua Next.js Server Response.
- Xây dựng Next.js Logout Route Handler ([app/api/auth/logout/route.ts](file:///d:/vibe_coding/ecommerce-platform/app/frontend/app/api/auth/logout/route.ts)): Xóa bỏ Cookie `HttpOnly` (`accessToken` & `refreshToken`) khi đăng xuất.
- Tuân thủ Tuyệt đối Quy chuẩn Bảo mật: **TUYỆT ĐỐI KHÔNG** lưu thông tin người dùng (`user`) hay `accessToken` vào LocalStorage hoặc Client Store state dưới dạng Plain Text.
- Tích hợp UI Form (`RegisterFormContainer`): Xử lý trọn vẹn 3 trạng thái **Loading** (Spinning button), **Error** (Validation & Server error alerts từ backend), và **Success** (Tự động đăng nhập qua Cookie HttpOnly, Toast thành công, điều hướng về `/`).

## [2026-08-09] Hoàn thành Tích hợp API Đăng Nhập & Quản lý Phiên (Cookie HttpOnly + Redis Session)
- Xây dựng Backend API NestJS (`POST /api/v1/auth/login`, `POST /api/v1/auth/refresh-token`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`): Xác thực `bcrypt` saltRound 12, cập nhật `lastLoginAt`, quản lý Refresh Token JTI trên Redis & Blacklist Access Token khi logout, cơ chế chống Replay Attack thu hồi phiên tự động.
- Xây dựng Next.js Route Handler ([app/api/auth/login/route.ts](file:///d:/vibe_coding/ecommerce-platform/app/frontend/app/api/auth/login/route.ts)): Tiếp nhận thông tin đăng nhập từ Client, gửi tới NestJS Backend và thiết lập Cookie `HttpOnly` (`accessToken` & `refreshToken`) trực tiếp phía Server.
- Tích hợp UI Form ([LoginFormContainer](file:///d:/vibe_coding/ecommerce-platform/app/frontend/components/auth/login-form-container.tsx)): Loại bỏ toàn bộ Mock Data, xử lý đủ 3 trạng thái **Loading** (Button spinner & disabled state), **Error** (Validation alert banner & Toast thông báo lỗi từ server), và **Success** (Cập nhật trạng thái `useAuthStore`, Toast thành công và chuyển hướng về `/`).

## [2026-08-09] Hoàn thành Tích hợp API Refresh Token tự động (Next Client & Next Server)
- Xây dựng Next.js Route Handler ([app/api/auth/refresh/route.ts](file:///d:/vibe_coding/ecommerce-platform/app/frontend/app/api/auth/refresh/route.ts)): Tiếp nhận yêu cầu refresh token từ Client, chuyển tiếp tới NestJS Backend (`POST /api/v1/auth/refresh-token`), và cập nhật Cookie HttpOnly cho `accessToken` (15m) & `refreshToken` (7d) mới với `path: '/'`.
- Xây dựng Client API Fetch Interceptor ([lib/client-api.ts](file:///d:/vibe_coding/ecommerce-platform/app/frontend/lib/client-api.ts)): Tự động bắt lỗi HTTP 401 trên Client Components, quản lý cờ `isRefreshing` và hàng đợi `failedQueue` chống race-condition, gọi `/api/auth/refresh` và retry tự động các request bị lỗi.
- Xây dựng Server API Fetch Interceptor ([lib/server-api.ts](file:///d:/vibe_coding/ecommerce-platform/app/frontend/lib/server-api.ts)): Tự động bắt lỗi HTTP 401 trên Next Server Context (Server Components, Route Handlers, Server Actions), đọc `refreshToken` từ `cookies()`, refresh trực tiếp với NestJS Backend và retry request gốc với `Authorization` header mới.
- Đồng bộ Cookie path giữa NestJS Backend AuthController và Next.js BFF (`path: '/'`), đảm bảo 0 lỗi TypeScript trên cả Frontend và Backend (`npx tsc --noEmit`).

## [2026-08-09] Hoàn thành Khôi Phục Phiên Đăng Nhập & Refresh Token Tự Động khi F5 (Auth Hydration)
- Sửa lỗi sinh `Role` Prisma Client backend: Thực thi `npx prisma generate` giải quyết triệt để lỗi TypeScript `Module '@prisma/client' has no exported member 'Role'`.
- Tối ưu Route Handler làm mới token ([app/api/auth/refresh/route.ts](file:///d:/vibe_coding/ecommerce-platform/app/frontend/app/api/auth/refresh/route.ts)): Đọc `refreshToken` thông qua `cookies()` từ `next/headers` và gửi sạch `Cookie: refreshToken=${refreshToken}` sang NestJS.
- Xây dựng Next.js Route Handler ([app/api/auth/me/route.ts](file:///d:/vibe_coding/ecommerce-platform/app/frontend/app/api/auth/me/route.ts)): BFF endpoint gọi NestJS `/api/v1/auth/me` sử dụng `serverApiFetch`. Tự động bắt 401, gọi NestJS refresh token và cấp lại Cookie HttpOnly mới.
- Xây dựng Custom Hook ([useAuthInit](file:///d:/vibe_coding/ecommerce-platform/app/frontend/hooks/use-auth-init.ts)): Khởi tạo phiên người dùng khi ứng dụng mount/F5, tự động cập nhật `user` và `isAuthenticated` vào Zustand store (`useAuthStore`).
## [2026-08-09] Hoàn thành Tích hợp API Trang Profile & Chức năng Chỉnh Sửa Thông Tin Cá Nhân
- Xây dựng NestJS Backend DTO & API Endpoint ([update-profile.dto.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/auth/dto/update-profile.dto.ts), [auth.service.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/auth/auth.service.ts), [auth.controller.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/auth/auth.controller.ts)): Định nghĩa `UpdateProfileDto` xác thực dữ liệu (`fullName`, `phone`, `avatarUrl`), cập nhật DB MySQL và mở endpoint `PATCH /api/v1/auth/profile` bảo mật bằng `JwtAuthGuard`.
- Xây dựng Next.js BFF Route Handler ([app/api/auth/profile/route.ts](file:///d:/vibe_coding/ecommerce-platform/app/frontend/app/api/auth/profile/route.ts)) & Helper ([lib/auth.ts](file:///d:/vibe_coding/ecommerce-platform/app/frontend/lib/auth.ts)): Đính kèm token tự động thông qua `serverApiFetch`, tự động làm mới token nếu hết hạn và chuyển tiếp request lên NestJS Backend.
## [2026-08-09] Hoàn thành Chức năng Đổi Mật Khẩu & Thu Hồi Tất Cả Token Cũ (Full-stack Security)
- Xây dựng NestJS Backend DTO & API Endpoint ([change-password.dto.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/auth/dto/change-password.dto.ts), [auth.service.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/auth/auth.service.ts), [auth.controller.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/auth/auth.controller.ts)): Xác thực mật khẩu cũ bằng `bcrypt.compare`, mã hóa mật khẩu mới với `saltRounds = 12`, kiểm tra trùng lặp mật khẩu cũ và mở endpoint `PATCH /api/v1/auth/change-password` bảo mật bằng `JwtAuthGuard` & `@Throttle`.
- Cơ chế Thu hồi Token Bảo mật Đa Trình Duyệt (Multi-device Security Token Revocation): Ngay khi đổi mật khẩu thành công, ghi nhận mốc thời gian `auth:password_changed:${userId}` trên Redis (TTL 15m), xóa toàn bộ Refresh Token của user khỏi Redis (`auth:refresh:${userId}:*`), và đưa `accessJti` hiện tại vào Blacklist. `JwtStrategy` kiểm tra `iat < passwordChangedAt` ➔ Vô hiệu hóa NGAY LẬP TỨC toàn bộ Access Token cũ trên TẤT CẢ trình duyệt/thiết bị khác.
- Xây dựng Next.js BFF Route Handler ([app/api/auth/change-password/route.ts](file:///d:/vibe_coding/ecommerce-platform/app/frontend/app/api/auth/change-password/route.ts)) & Helper ([lib/auth.ts](file:///d:/vibe_coding/ecommerce-platform/app/frontend/lib/auth.ts)): Tự động xóa sạch HttpOnly Cookies (`accessToken` & `refreshToken`) trên Server context khi đổi mật khẩu thành công.
- Xây dựng UI Component ([change-password-card.tsx](file:///d:/vibe_coding/ecommerce-platform/app/frontend/components/profile/change-password-card.tsx) & [profile-container.tsx](file:///d:/vibe_coding/ecommerce-platform/app/frontend/components/profile/profile-container.tsx)): Thẻ đổi mật khẩu độc lập hỗ trợ nút Ẩn/Hiện mật khẩu, validation đồng bộ 100% với trang Đăng ký, tự động xóa Zustand Store client state và điều hướng sang `/login` yêu cầu người dùng đăng nhập lại bằng mật khẩu mới. 0 lỗi TypeScript (`npx tsc --noEmit`).
- **Tổng hợp Toàn Bộ Lịch Sử & Tài Liệu Kỹ Thuật Module Auth:** [AUTH_MODULE_SUMMARY.md](file:///d:/vibe_coding/ecommerce-platform/.docs/AUTH_MODULE_SUMMARY.md)

## [2026-08-10] Hoàn thành Module Thanh Toán Đơn Hàng (Checkout Page) Full-stack
- Quy hoạch kỹ thuật ([07-checkout-plan.md](file:///d:/vibe_coding/ecommerce-platform/.docs/frontend-plans/07-checkout-plan.md)), Design Brief ([07-checkout-brief.md](file:///d:/vibe_coding/ecommerce-platform/.docs/design-briefs/07-checkout-brief.md)) & Thiết kế giao diện Stitch UI Desktop Screen ID `6d123043543c4edcbb0ca61690cf4214` đồng bộ Master Layout.
- Xây dựng UI Trang Thanh Toán ([checkout-container.tsx](file:///d:/vibe_coding/ecommerce-platform/app/frontend/components/checkout/checkout-container.tsx), [user-shipping-section.tsx](file:///d:/vibe_coding/ecommerce-platform/app/frontend/components/checkout/shipping/user-shipping-section.tsx), [order-summary-section.tsx](file:///d:/vibe_coding/ecommerce-platform/app/frontend/components/checkout/summary/order-summary-section.tsx), [coupon-input-container.tsx](file:///d:/vibe_coding/ecommerce-platform/app/frontend/components/checkout/summary/coupon-input-container.tsx)): Form thông tin giao hàng auto-fill profile, chọn phương thức vận chuyển, nhập voucher có `useDebounce`, tính toán tổng tiền chuẩn mực.
- Tích hợp 2 Popup Modal Thanh Toán ([cod-confirmation-modal.tsx](file:///d:/vibe_coding/ecommerce-platform/app/frontend/components/checkout/modals/cod-confirmation-modal.tsx) & [qr-payment-modal.tsx](file:///d:/vibe_coding/ecommerce-platform/app/frontend/components/checkout/modals/qr-payment-modal.tsx)): Hỗ trợ COD với popup ghi chú nhận hàng & VietQR Code MB Bank thật, đồng hồ đếm ngược 15p, sao chép nhanh STK/Nội dung CK và polling tự động 3s/lần.
- Xây dựng BFF Proxy Route Handler ([app/api/download-qr/route.ts](file:///d:/vibe_coding/ecommerce-platform/app/frontend/app/api/download-qr/route.ts)): Hỗ trợ nút *"Tải mã QR Code"* tải trực tiếp file ảnh `.png` về thiết bị mà không bị chặn CORS hay redirect trang.
- Gắn Link Điều hướng `/checkout`: Tích hợp đồng bộ nút *"Thanh Toán Ngay ⚡"* tại Cart Drawer ([cart-drawer.tsx](file:///d:/vibe_coding/ecommerce-platform/app/frontend/components/cart/cart-drawer.tsx)) và nút *"Mua ngay"* tại trang Chi tiết sản phẩm ([product-info.tsx](file:///d:/vibe_coding/ecommerce-platform/app/frontend/components/product-detail/product-info.tsx)). 0 lỗi TypeScript (`npx tsc --noEmit`).

## [2026-08-10] Hoàn thành Tích hợp API Lịch sử Đơn hàng & Trang Xem Chi Tiết Đơn Hàng (Full-stack)
- **Tích hợp API Lịch sử đơn hàng:** Nối API `GET /api/v1/orders/my-orders` vào trang Profile. Tự động chuyển đổi giữa 5 đơn mới nhất ở tab Tổng quan và toàn bộ danh sách ở tab Đơn hàng (kèm thanh phân trang Full-stack).
- **Phân tách Trạng thái:** Hiển thị rõ ràng 2 nhãn độc lập: Trạng thái Đơn hàng (`orderStatus`) & Trạng thái Thanh toán (`paymentStatus`), hiển thị mốc thời gian `paidAt` khi đã xác nhận chuyển khoản thành công.
- **Backend Order Detail API (`GET /api/v1/orders/:orderCode`):** Trả về đầy đủ thông tin đơn hàng, danh sách món mua, phí vận chuyển, giảm giá voucher, thông tin người nhận, địa chỉ giao hàng và thông tin VietQR (nếu chưa thanh toán). Có kiểm tra quyền truy cập của User.
- **Next.js Order Detail Page (`app/orders/[orderCode]/page.tsx`):** Dựng trang chi tiết dạng Async Server Component + Smart Client Component `OrderDetailContainer` đầy đủ Stepper tiến trình vận chuyển, bảng kê giá, thẻ thông tin người nhận, nút In hóa đơn và tích hợp VietQR Payment Modal.

## [2026-08-10] Hoàn thành Chức năng Theo dõi Đơn hàng trong Trang Profile (Full-stack Order Tracking)
- **Backend API & Service (`orders.service.ts` & `orders.controller.ts`):** Nâng cấp endpoint `GET /api/v1/orders/my-orders` hỗ trợ lọc theo trạng thái (`status`), tìm kiếm (`search` theo orderCode/tên món ăn) và trả về tổng số lượng `statusCounts` của từng trạng thái đơn hàng.
- **Next.js BFF & Client API (`my-orders/route.ts` & `lib/orders.ts`):** Chuyển tiếp query params `status` và `search` từ Frontend lên Backend, đính kèm `statusCounts` vào response interface `MyOrdersResponse`.
- **Thanh lọc Trạng thái & Tim kiếm Debounced (`order-history-list.tsx`):** Thanh Tab trượt ngang với 7 nhãn trạng thái và badge đếm số lượng thời gian thực, kết hợp ô tìm kiếm sử dụng `useDebounce` (trễ 400ms) tuân thủ quy chuẩn hiệu năng.
- **Progress Stepper & Quick Action Buttons (`order-history-list.tsx`):** Mini progress bar hiển thị mốc tiến trình trực quan trên từng thẻ đơn hàng, kèm các nút hành động nhanh *"Theo dõi hành trình 🚚"*, *"Thanh toán VietQR 💳"* và *"Mua lại 🛒"*.
- **Modal Theo dõi Chi tiết Hành trình (`order-tracking-modal.tsx`):** Component Modal với timeline tiến trình giao hàng dọc, hiển thị mốc thời gian, người nhận, địa chỉ, danh sách sản phẩm và các nút thao tác nhanh. 0 lỗi TypeScript (`npx tsc --noEmit`).

## [2026-08-10] Hoàn thành Chức năng Quản lý Địa chỉ Nhận hàng (Profile & Checkout) Full-stack
- **Prisma DB Schema & Migration (`schema.prisma`):** Bổ sung model `Address` kết nối quan hệ 1-n với `User`, lưu trữ `recipientName`, `phone`, `provinceCode`, `provinceName`, `districtCode`, `districtName`, `wardCode`, `wardName`, `detailAddress` và cờ `isDefault`. Đã sync thành công DB MySQL (`npx prisma db push`).
- **NestJS Addresses Module (`addresses.service.ts` & `addresses.controller.ts`):** Cung cấp 6 endpoints RESTful chuẩn mực (`GET`, `POST`, `PATCH`, `DELETE`, `PATCH /:id/set-default`) bảo mật qua `JwtAuthGuard`. Tự động quản lý địa chỉ mặc định duy nhất per user bằng Prisma Transaction.
- **Next.js BFF & Client Helper (`addresses/route.ts` & `lib/addresses.ts`):** Tự động đính kèm HttpOnly Cookies, hỗ trợ Refresh Token Rotation tự động và retry request khi 401.
- **UI Trang Hồ sơ cá nhân (`address-manager-card.tsx` & `address-edit-modal.tsx`):** Giao diện Quản lý sổ địa chỉ với Modal thêm/sửa địa chỉ, badge `[★ Địa chỉ mặc định]`, nút thiết lập mặc định, và nút xóa có xác nhận.
- **UI Trang Thanh toán (`checkout-address-selector.tsx` & `user-shipping-section.tsx`):** Tự động tải và chọn Địa chỉ mặc định của người dùng khi truy cập Checkout, cho phép chọn nhanh giữa các địa chỉ đã lưu hoặc chuyển sang "Tự nhập địa chỉ mới" đi kèm checkbox *"Lưu địa chỉ này vào sổ địa chỉ để sử dụng cho lần sau"*. 0 lỗi TypeScript (`npx tsc --noEmit`).

## [2026-08-10] Hoàn thành Trang Danh sách Sản phẩm theo Category (/categories/[slug]) & Đồng bộ Link Trang chủ
- **Async Server Component Dynamic Route ([app/categories/[slug]/page.tsx](file:///d:/vibe_coding/ecommerce-platform/app/frontend/app/categories/%5Bslug%5D/page.tsx)):** Xây dựng route động `/categories/[slug]` hiển thị danh sách sản phẩm lọc theo `slug` danh mục. Tự động trả về `notFound()` nếu danh mục không tồn tại. Tái sử dụng trọn vẹn UI và bộ lọc từ `/products`.
- **Dynamic Navigation Hook ([hooks/use-product-list-navigation.ts](file:///d:/vibe_coding/ecommerce-platform/app/frontend/hooks/use-product-list-navigation.ts)):** Cập nhật `useProductListNavigation` tự động chuyển đổi URL Path giữa `/categories/${slug}` và `/products` khi chọn danh mục khác nhau, giữ nguyên trạng thái bộ lọc giá, tồn kho, sắp xếp và từ khóa tìm kiếm.
- **Thay link Chuyên mục Trang chủ ([category-rail.tsx](file:///d:/vibe_coding/ecommerce-platform/app/frontend/components/home/category-rail.tsx)):** Cập nhật `CategoryRail` trên Trang chủ sử dụng Next.js `<Link>` dẫn trực tiếp đến `/categories/${slug}` (hoặc `/products` đối với mục "Tất cả").
- **Đồng bộ Header & Footer ([header.tsx](file:///d:/vibe_coding/ecommerce-platform/app/frontend/components/layout/header.tsx), [footer.tsx](file:///d:/vibe_coding/ecommerce-platform/app/frontend/components/layout/footer.tsx)):** Đã cập nhật tất cả liên kết danh mục trên Header drawer và Footer sang cấu trúc `/categories/ten-slug`. 0 lỗi TypeScript (`npx tsc --noEmit`).

## [2026-08-11] Hoàn thành Master Layout Admin Dashboard (app/dash)
- Xây dựng toàn bộ cấu trúc layout Admin Dashboard tại `app/dash/my-app`: `LayoutShell`, `AdminSidebar`, `AdminHeader`, `SidebarNav`, `SidebarNavItem`, `SidebarNavGroup`, `SidebarFooter`, `AdminSearchBar`, `HeaderActions`, `AdminMainContent`, `BreadcrumbNav`.
- Cấu hình Zustand store `sidebar.store.ts` & `admin-auth.store.ts`, định nghĩa domain types (`admin-user.types.ts`, `nav.types.ts`, `notification.types.ts`).
- Build thành công, 0 lỗi TypeScript.

## [2026-08-11] Hoàn thành UI Trang Quản lý Chuyên mục (Admin Dashboard — Categories)
- Quy hoạch kỹ thuật Frontend (`01-category-plan.md`) từ idea `01-category-idea.md`, mockup `dash-products/index.html`.
- Xây dựng hoàn chỉnh 10 components: `CategoryPageClient` (Client Container, useState + useDebounce 300ms, CRUD mock), `CategoryPageHeader`, `CategoryFilterBar`, `CategoryTable`, `CategoryTableRow`, `StatusBadge`, `CategoryPagination`, `CategoryFormModal` (Add/Edit, auto-slug), `DeleteConfirmModal`, `page.tsx` (Server Component).
- Thêm `'use client'` đúng chỗ để onClick handlers hoạt động; xóa double padding với `AdminMainContent`. Build thành công, 0 lỗi TypeScript.

## [2026-08-12] Hoàn thành Tích hợp API Quản lý Chuyên mục & Upload Ảnh Icon (Full-stack Admin Categories)
- **Backend Quy hoạch & API Admin Categories ([category-admin-plan.md](file:///d:/vibe_coding/ecommerce-platform/.docs/backend-plans/dashboard/category-admin-plan.md)):** Xây dựng 5 RESTful endpoints (`GET`, `GET /:id`, `POST`, `PATCH`, `DELETE`) bảo mật qua `JwtAuthGuard` & `RolesGuard(ADMIN, STAFF)`.
- **Logic Nghiệp vụ & An toàn Dữ liệu:** Chống đệ quy circular reference khi gán parentId, tự động sinh slug từ tiếng Việt có dấu, kiểm tra an toàn dữ liệu (chặn xóa khi còn sản phẩm/chuyên mục con) và tự động xóa cache Redis (`cache:v1:categories:*`).
- **Module Upload Ảnh Icon:** Tích hợp `multer` upload ảnh (PNG, JPG, WebP, SVG), lưu file dạng tương đối (`/uploads/images/filename.ext`), phục vụ static files qua NestJS `useStaticAssets`.
- **Tích hợp UI Admin Dashboard (Server Component + Toast UI):** Chuyển `page.tsx` thành async Server Component pre-fetch dữ liệu trang đầu (SSR), xây dựng `ToastProvider` thay thế alert mặc định, component `ImageUploader` hỗ trợ Drag & Drop file + xem trước + URL link. Tự động ghép origin từ biến môi trường `NEXT_PUBLIC_API_URL`. 0 lỗi TypeScript trên cả 3 dự án.

## [2026-08-12] Hoàn thành Quy hoạch, Backend API & Tích hợp UI Module Quản lý Sản phẩm (Full-stack Admin Products)
- **Bản quy hoạch Back-end & DB Schema (`02-product-plan.md` & `schema.prisma`):** Định nghĩa chi tiết DTO, API Contract, bổ sung `shortDescription` JSON, `longDescription` JSON, trường `images` JSON (thư viện ảnh phụ đính kèm) và các index tối ưu `price`/`stock`. Đồng bộ thành công MySQL DB qua `npx prisma db push`.
- **NestJS Admin Products Module (`admin-products.controller.ts` & `admin-products.service.ts`):** Xây dựng 5 RESTful endpoints (`GET`, `GET /:id`, `POST`, `PATCH`, `DELETE`) bảo mật qua `JwtAuthGuard` & `RolesGuard`. Xử lý tự động sinh slug, validation `salePrice < price`, xóa cache Redis public (`cache:v1:products:*`) và kiểm tra an toàn đơn hàng (chặn xóa vĩnh viễn sản phẩm đã có `OrderItem`).
- **Tích hợp UI Admin Dashboard (`ProductPageClient` & `ProductFormContainer`):** Tải danh sách SSR pre-fetch, bộ lọc debounced search, chọn danh mục động, tích hợp JSON Rich Editor, tự động nối origin backend `getImageUrl` và xử lý đầy đủ 3 trạng thái UI (Loading, Error với Toast/Alert, Success/Empty).
- **Thư viện ảnh sản phẩm & Chức năng sắp xếp thứ tự (Media Gallery & Reordering):** Tải lên nhiều file ảnh từ thiết bị/dán URL, chọn 1 ảnh làm đại diện chính ⭐, nút di chuyển Trái/Phải để sắp xếp thứ tự vị trí hiển thị `#1`, `#2`, `#3`... và tự động chuẩn hóa vị trí. Build thành công 100% trên cả Frontend và Backend.

## [2026-08-12] Hoàn thành Tích hợp Refresh Token Tự Động cho Admin Dashboard (app/dash)
- **Next.js BFF Route Handler (`app/api/auth/refresh/route.ts`):** Nhận yêu cầu làm mới phiên làm việc từ Admin Client, chuyển tiếp tới NestJS Backend (`POST /api/v1/auth/refresh-token`), và cập nhật Cookie HttpOnly cho `accessToken` & `refreshToken` mới.
- **Client-side Interceptor (`lib/admin-api.ts`):** Tạo `adminFetch` tập trung cho toàn bộ Admin Dashboard (Categories, Products, Uploads). Tự động bắt HTTP 401 Unauthorized, quản lý hàng đợi `failedQueue` & cờ `isRefreshing` chống race-condition, gọi `/api/auth/refresh` (hoặc fallback NestJS), lưu token vào `localStorage` & cookies, tự động retry request ban đầu hoặc chuyển hướng về `/login` khi phiên hết hạn.
- **Server-side Interceptor & SSR Fix (`lib/server/categories-api.ts`):** Không thực hiện xoay (rotate) refresh token trực tiếp trong Server Components trong quá trình SSR (do Next.js Server Components không thể ghi cookie về trình duyệt). Khi gặp 401 trên SSR, ném lỗi để Client Component mount tự động gọi `/api/auth/refresh` (Next.js Route Handler), đảm bảo token mới luôn được ghi vào `localStorage` và `cookies` thành công 100%. Build thành công 100%, 0 lỗi TypeScript (`npx tsc --noEmit`).
- **Hiển thị Thông tin User Thật & Chức năng Đăng xuất (`auth-api.ts`, `use-admin-auth-init.ts`, `user-profile-dropdown.tsx`):** Loại bỏ Mock Data, khởi tạo hook `useAdminAuthInit` tự động gọi API NestJS `GET /api/v1/auth/me` hiển thị tên thật (`fullName`), avatar và vai trò (`ADMIN`/`STAFF`) của người dùng lên Header Header & Dropdown. Tích hợp chức năng Đăng xuất gọi `POST /api/v1/auth/logout`, thu hồi token phía backend, xóa sạch `localStorage`/cookies và điều hướng mượt mà sang `http://localhost:3001/login`.

## [2026-08-12] Hoàn thành UI Trang Quản lý Đơn hàng (Admin Dashboard — Order Management)
- **Thi công UI theo kế hoạch `03-order-plan.md` ([app/dash/my-app](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app)):** Xây dựng toàn bộ giao diện Danh sách đơn hàng (`/orders`) và Xem chi tiết đơn hàng (`/orders/[id]`) với Bento Grid Layout, Stepper tiến trình 5 bước và các thẻ thông tin chi tiết.
- **Bộ lọc & Tìm kiếm Debounced:** Tìm kiếm debounced 400ms theo mã đơn, tên khách, SĐT, email; lọc theo tab trạng thái đơn, trạng thái thanh toán và khoảng ngày khởi tạo.
- **Cập nhật Trạng thái Đơn hàng & Thanh toán:** Hỗ trợ menu dropdown chọn nhanh và popup modal xác nhận chuyển đổi trạng thái đơn hàng và trạng thái thanh toán thời gian thực với Toast feedback.
- **Hiển thị Ghi chú (`orderNote` DB):** Hiển thị thẻ ghi chú khách hàng nổi bật tại hàng bảng danh sách và khối thông tin giao hàng màn chi tiết. Build thành công 100%, 0 lỗi TypeScript (`npx tsc --noEmit`).

## [2026-08-12] Hoàn thành Tự động Xóa File Ảnh Thực Tế Khi Xóa Categories & Products (Full-stack Backend)
- **Xây dựng `UploadService` ([upload.service.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/upload/upload.service.ts)):** Trích xuất tên file an toàn, kiểm tra tham chiếu DB (Category, Product imageUrl/images JSON, Banner) chống xóa nhầm ảnh dùng chung và xóa file thực tế trên ổ đĩa bằng `fs.promises.unlink`.
- **Tích hợp Admin Categories Service ([admin-categories.service.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/categories/admin-categories.service.ts)):** Tự động phát hiện và xóa file ảnh `iconUrl` khi xóa chuyên mục hoặc khi cập nhật thay đổi ảnh mới.
- **Tích hợp Admin Products Service ([admin-products.service.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/products/admin-products.service.ts)):** Tự động dọn dẹp ảnh đại diện chính (`imageUrl`) và toàn bộ ảnh phụ (`images` JSON) khi xóa sản phẩm hoặc khi gỡ bỏ ảnh khỏi sản phẩm trong thao tác cập nhật. NestJS build thành công 100%, 0 lỗi TypeScript.

## [2026-08-12] Hoàn thành Đồng bộ URL Hình Ảnh Frontend & Admin Dashboard theo API Origin (Full-stack UI)
- **Cập nhật `getImageUrl` Helper ([app/frontend/lib/image-url.ts](file:///d:/vibe_coding/ecommerce-platform/app/frontend/lib/image-url.ts) & [app/dash/my-app/lib/image-url.ts](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/lib/image-url.ts)):** Tự động chuẩn hóa các path tương đối (dạng `/uploads/images/file.ext` hoặc `uploads/images/file.ext`) bằng cách ghép origin từ `NEXT_PUBLIC_API_URL` (mặc định `http://localhost:3001`), đồng thời giữ nguyên các URL remote bên ngoài (Unsplash, VietQR) và emoji.
- **Tích hợp Đồng Bộ Toàn Bộ Frontend Components:** Cập nhật trọn vẹn `HeroBanner`, `CategoryRail` (hỗ trợ hiển thị mượt mà cả icon ảnh và emoji), `ProductCard`, `ProductCardList`, `SearchSuggestItem`, `ProductListHeroBanner`, `ProductGallery` (ảnh chính + thumbnails), `CartItem`, `MiniCartItem`, `OrderDetailContainer`, `OrderHistoryList`, `OrderTrackingModal`. Build thành công 100%, 0 lỗi TypeScript trên cả 3 ứng dụng.

## [2026-08-12] Hoàn thành Quy hoạch, Database, Backend API & Tích hợp UI Quản lý Đơn hàng (Full-stack Admin Orders)
- **Quy hoạch & Database Schema (`03-order-plan.md` & `schema.prisma`):** Xây dựng bản thiết kế kỹ thuật Back-end cho Admin Order Management, bổ sung trường `cancelReason`, `completedAt` và các index tối ưu `idx_order_admin_filter`, `idx_order_customer_phone`, `idx_order_customer_email`. Sync DB thành công qua `npx prisma db push` & `npx prisma generate`.
- **NestJS Admin Orders API ([admin-orders.controller.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/orders/admin-orders.controller.ts) & [admin-orders.service.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/orders/admin-orders.service.ts)):** Xây dựng 3 RESTful API Endpoints (`GET /api/v1/admin/orders`, `GET /api/v1/admin/orders/:id`, `PATCH /api/v1/admin/orders/:id/status`) bảo mật bằng `JwtAuthGuard` & `RolesGuard(ADMIN, STAFF)`.
- **State Machine Validation & Prisma Transaction:** Kiểm soát chuyển đổi trạng thái đơn hàng (chặn sửa đơn đã `DELIVERED`/`CANCELLED`), tự động hoàn trả `stock` sản phẩm trong `prisma.$transaction` khi hủy đơn, tự động set `completedAt`/`paidAt` khi giao thành công, và xóa cache Redis public.

## [2026-08-12] Hoàn thành Chức năng Gửi Email Thông báo Khách hàng khi Admin Xác nhận Đơn hàng & Thanh toán
- **Schema & Database (`schema.prisma`):** Bổ sung enum `EmailType` cho `ORDER_STATUS_CHANGED` và `PAYMENT_CONFIRMED`. Sync DB thành công qua `npx prisma db push` & `npx prisma generate`.
- **HTML Email Templates ([email-templates.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/mail/templates/email-templates.ts)):** Xây dựng 2 mẫu Email HTML chuyên nghiệp với Handlebars: `renderOrderConfirmedByAdminEmail` (thông báo xác nhận đơn) và `renderPaymentConfirmedByAdminEmail` (thông báo xác nhận thanh toán thành công).
- **Mail Service & Controller ([mail.service.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/mail/mail.service.ts)):** Thêm 2 phương thức `sendOrderConfirmedNotification` và `sendPaymentConfirmedNotification` tự động ghi nhận nhật ký `EmailLog` bất đồng bộ.
- **Tự động kích hoạt khi Admin cập nhật ([admin-orders.service.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/orders/admin-orders.service.ts)):** Inject `MailService` vào `AdminOrdersService`, tự động phát tín hiệu gửi Email thông báo tới email khách hàng ngay khi Admin chuyển trạng thái đơn sang `CONFIRMED` hoặc chuyển thanh toán sang `PAID`. Build thành công 100%, 0 lỗi TypeScript (`npx tsc --noEmit`).

## [2026-08-12] Hoàn thành Chức năng Real-time In-App Push Notifications & Kiểm soát Trạng thái Không Đổi (Strict Status Check)
- **Database Schema & Prisma Client ([schema.prisma](file:///d:/vibe_coding/ecommerce-platform/app/backend/prisma/schema.prisma)):** Tạo enum `NotificationType` và model `Notification` lưu trữ thông báo in-app bền vững cho khách hàng. Sync DB MySQL qua `npx prisma db push` & `npx prisma generate`.
- **Backend Real-time SSE Push Module ([notifications.service.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/notifications/notifications.service.ts) & [notifications.controller.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/notifications/notifications.controller.ts)):** Xây dựng luồng Server-Sent Events (SSE) `/api/v1/notifications/sse` qua RxJS `Subject`, kết hợp 3 RESTful APIs phân trang thông báo cá nhân, đếm chưa đọc và đánh dấu đã đọc (`markAsRead`).
- **Quy tắc Kiểm soát Trạng thái Nghiêm ngặt (Strict Check in [admin-orders.service.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/orders/admin-orders.service.ts)):** Bổ sung cờ `hasOrderStatusChanged` & `hasPaymentStatusChanged`. Nếu Admin gửi request cập nhật nhưng **trạng thái KHÔNG THAY ĐỔI** ➔ Hệ thống tự động log `[Notification Skipped]` và **CẤM kích hoạt phát cả Email lẫn In-App Push Notification**.
## [2026-08-12] Hoàn thành Mở rộng Kích hoạt Thông báo (Email & In-App) Cho Mọi Trạng thái Đơn hàng
- **Mở rộng Email Template & Service ([email-templates.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/mail/templates/email-templates.ts) & [mail.service.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/mail/mail.service.ts)):** Xây dựng `renderOrderStatusUpdatedByAdminEmail` và `sendOrderStatusUpdatedNotification` hỗ trợ phát Email cho TẤT CẢ các trạng thái chuyển đổi (`CONFIRMED`, `PROCESSING`, `SHIPPING`, `DELIVERED`, `CANCELLED`, `REFUNDED`), kèm badge màu sắc trực quan và lý do hủy đơn nếu có.
- **Tích hợp Admin Orders Service ([admin-orders.service.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/orders/admin-orders.service.ts)):** Đảm bảo kích hoạt song song cả Email và In-App SSE Push Notification cho khách hàng ngay khi có bất kỳ thay đổi trạng thái nào từ Admin Dashboard. Xử lý trường hợp khách vãng lai (không có `userId`) tự động ghi log và ưu tiên gửi Email trực tiếp. Build thành công 100%, 0 lỗi TypeScript (`npx tsc --noEmit`).

## [2026-08-13] Hoàn thành Chức năng Xuất Báo Cáo Excel (.XLSX Native) & In Hóa Đơn Bán Hàng (Full-stack Admin Dashboard)
- **Backend API Xuất Báo Cáo Excel ([admin-orders.controller.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/orders/admin-orders.controller.ts) & [admin-orders.service.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/orders/admin-orders.service.ts)):** Cài đặt thư viện `exceljs`, xây dựng phương thức `exportOrdersReportExcel` tạo tập tin Excel nhị phân thật (`.xlsx`). Định dạng Header nổi bật màu xanh `#4880FF`, chữ trắng đậm, tự động căn chỉnh độ rộng cột, căn lề và định dạng tiền tệ (`#,##0 "đ"`). Bảo đảm 100% không bị lỗi mã hóa font Tiếng Việt hay lỗi phân cách cột khi mở trên Excel hay bất kỳ phần mềm bảng tính nào.
- **Frontend Dashboard Module Xuất Báo Cáo ([export-report-modal.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/orders/components/export-report-modal.tsx) & [export-orders-api.ts](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/orders/api/export-orders-api.ts)):** Tích hợp nút *"Xuất Báo Cáo"* và Modal tải tập tin **`bao-cao-don-hang-{date}.xlsx`** trực tiếp về máy tính.
- **Mẫu In Hóa Đơn Chuyên Nghiệp ([invoice-printable.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/orders/components/invoice-printable.tsx) & [print-invoice-modal.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/orders/components/print-invoice-modal.tsx)):** Xây dựng giao diện Hóa đơn bán lẻ chuẩn mực khớp 100% bản vẽ visual, hiển thị thông tin cửa hàng, khách hàng, phương thức vận chuyển, danh sách sản phẩm, thanh toán và tô màu trạng thái. Hỗ trợ 2 chế độ in: **Khổ A4 Enterprise** & **Bill nhiệt 80mm**.
- **Tích hợp Nút In Hóa Đơn Trực Quan ([print-invoice-button.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/orders/components/print-invoice-button.tsx) & [order-table-row.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/orders/components/order-table-row.tsx)):** Đặt nút in hóa đơn dạng icon trực tiếp tại từng hàng trong bảng danh sách đơn hàng và nút chính tại màn hình Chi tiết đơn hàng `/orders/[id]`. Đã bọc CSS `@media print` giúp ẩn toàn bộ layout thừa của Dashboard khi in. Build thành công 100%, 0 lỗi TypeScript trên 3 dự án (`npx tsc --noEmit`).

## [2026-08-14] Hoàn thành Quy hoạch & UI Trang Quản lý Khách hàng (Admin Dashboard — Customer Management)
- **Tạo bản quy hoạch kỹ thuật ([04-customer-plan.md](file:///d:/vibe_coding/ecommerce-platform/.docs/frontend-plans/dashboard/04-customer-plan.md)):** Phân rã chi tiết cây component, state management, types, style specifications từ idea `04-customer-idea.md`.
- **Xây dựng UI Danh sách Khách hàng ([/customers](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/app/%28dashboard%29/customers/page.tsx)):** Đầy đủ bộ lọc `useDebounce` 400ms, lọc loại khách hàng (Thành viên vs Vãng lai), lọc trạng thái, phân trang, Modal tạo khách hàng thủ công, Modal chỉnh sửa thông tin và Modal cập nhật trạng thái tài khoản.
- **Xây dựng UI Chi tiết Khách hàng ([/customers/[id]](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/app/%28dashboard%29/customers/%5Bid%5D/page.tsx)):** Đầy đủ thẻ thông tin cá nhân, chỉ số kinh doanh tài chính (Tổng chi tiêu text `#4880FF`, số đơn, AOV), Sổ địa chỉ nhận hàng (Modal thêm địa chỉ mới) và Bảng lịch sử đơn hàng có phân trang nội bộ kèm link sang `/orders/[id]`. Đã đăng ký link Customers vào Admin Sidebar. 0 lỗi TypeScript (`npx tsc --noEmit`).

## [2026-08-14] Hoàn thành Tích hợp API Quản lý Khách hàng Full-stack (Admin Dashboard Customers)
- **Quy hoạch & API Contract ([04-customer-plan.md](file:///d:/vibe_coding/ecommerce-platform/.docs/backend-plans/dashboard/04-customer-plan.md) & [04-customer-plan.md](file:///d:/vibe_coding/ecommerce-platform/.docs/endpoint-apis/04-customer-plan.md)):** Thiết kế và triển khai 9 RESTful API Endpoints cho Admin Customers (`GET /api/v1/admin/customers`, `GET /:id`, `POST`, `PATCH /:id/status`, `PATCH /:id`, `GET /:id/orders`, `POST /:id/addresses`, `PATCH /:id/addresses/:addressId/default`, `DELETE /:id/addresses/:addressId`) bảo mật bằng `JwtAuthGuard` & `RolesGuard(ADMIN, STAFF)`.
- **Logic Nghiệp vụ & Thu hồi Token trên Redis:** Hỗ trợ thống kê chỉ số tài chính (Tổng chi tiêu, Số đơn, AOV) cho cả Khách thành viên (`REGISTERED`) và Khách vãng lai (`GUEST`). Khi khóa tài khoản (`BLOCKED`), tự động thu hồi toàn bộ Refresh Tokens khỏi Redis (`auth:refresh:${userId}:*`) và vô hiệu hóa lập tức các phiên làm việc đang hoạt động.
- **Tích hợp UI Admin Dashboard (Client API & Toast UI):** Đấu nối `customers-api.ts` sử dụng `adminFetch` (hỗ trợ refresh token tự động), loại bỏ 100% Mock Data, xử lý đầy đủ 3 trạng thái **Loading** (Spinner animation), **Error** (Banner & Toast thông báo lỗi), và **Success** (Render bảng dữ liệu, phân trang Server-side, Modals tạo mới / sửa / đổi trạng thái / thêm địa chỉ). Build thành công 100%, 0 lỗi TypeScript trên cả 3 dự án (`npx tsc --noEmit`).

## [2026-08-14] Nâng cấp Chức năng Quản lý Khách hàng (Validate Mật khẩu, Ghi chú Nội bộ, Thêm Địa chỉ Khách vãng lai)
- **Chuẩn hóa Rule Validate Mật khẩu ([create-customer.dto.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/customers/dto/create-customer.dto.ts) & [create-customer-modal.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/customers/components/create-customer-modal.tsx)):** Đồng bộ quy tắc mật khẩu khi Admin tạo mới khách hàng khớp 100% với `RegisterDto` (Độ dài 6-50 ký tự, phải chứa ít nhất 1 chữ cái và 1 chữ số). Tự động sinh mật khẩu mặc định an toàn (`Password123`) nếu để trống.
- **Tính năng Ghi chú Nội bộ ([schema.prisma](file:///d:/vibe_coding/ecommerce-platform/app/backend/prisma/schema.prisma) & [admin-customers.service.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/customers/admin-customers.service.ts)):** Bổ sung trường `notes` trong `User` model DB MySQL cho Khách hàng thành viên và lưu trữ ghi chú trong Redis (`customer:notes:guest:${identifier}`) cho Khách vãng lai.
- **Hỗ trợ Sổ địa chỉ & Thêm địa chỉ mới cho Khách vãng lai:** Cho phép Admin thêm địa chỉ giao hàng mới, đổi địa chỉ mặc định và xóa địa chỉ cho cả Khách hàng vãng lai (`GUEST`) thông qua lưu trữ Redis `customer:addresses:guest:${identifier}` kết hợp lịch sử đơn hàng.
- **Khắc phục hoàn toàn lỗi 404 & Khớp dữ liệu JS Memory:** Đảm bảo 100% khách hàng trong bảng danh sách khi bấm xem chi tiết đều render dữ liệu thành công với HTTP Status 200 OK. Build thành công 100%, 0 lỗi TypeScript trên cả 3 dự án (`npx tsc --noEmit`).

## [2026-08-14] Hoàn thành Quy hoạch & UI Trang Thiết lập Hệ thống (Admin Dashboard — Settings)
- **Quy hoạch kỹ thuật (`05-settings-plan.md`):** Phân rã cây component, state management, types, style specifications từ idea `05-settings-idea.md`.
- **UI Trang Thiết lập Hệ thống (`app/dash/my-app/app/(dashboard)/settings`):** Dựng 6 tab cấu hình (Cấu hình chung, VietQR & COD, Phí giao hàng & Freeship, Banner Repeater, Navigation Menu Repeater, SEO & Social Links).
- **Phân loại Banner & Repeater Manager:** Hỗ trợ phân loại Banner Trang chủ (`HOME`) vs Trang sản phẩm (`PRODUCT`), lọc nhanh, sắp xếp thứ tự (Up/Down) và bật/tắt kích hoạt. Floating Save Bar báo thay đổi chưa lưu. Build thành công 100%, 0 lỗi TypeScript (`npx tsc --noEmit`).
## [2026-08-22] Hoàn thành Tích hợp API Thiết lập Hệ thống Full-stack (Admin Settings, Dynamic SMTP, Auto-save & Drag-Drop)
- **Backend API & Dynamic SMTP ([05-settings-plan.md](file:///d:/vibe_coding/ecommerce-platform/.docs/backend-plans/dashboard/05-settings-plan.md)):** Hoàn thành trọn bộ API Cấu hình chung, Navigation Menus, SEO & Metadata, Cấu hình Email SMTP với Dynamic Transporter và kiểm tra kết nối Test Mail thời gian thực.
- **Frontend Dashboard Tích hợp & Auto-save:** Xây dựng Form cấu hình Email SMTP mới, nâng cấp Form SEO & Cấu hình chung, tích hợp Drag & Drop kéo thả sắp xếp Menu Navigation, chuyển đổi sang cơ chế Tự động lưu (Auto-save debounce 800ms) và bảo toàn trạng thái tab khi tải lại trang qua URL search params. Build thành công 100%, 0 lỗi TypeScript (`npx tsc --noEmit`).

## [2026-08-22] Hoàn thành Tích hợp Cấu hình chung & Menu Navigation ra Frontend Storefront (Full-stack Next.js)
- **Data Types & Fetcher ([types/settings.ts](file:///d:/vibe_coding/ecommerce-platform/app/frontend/types/settings.ts) & [lib/settings.ts](file:///d:/vibe_coding/ecommerce-platform/app/frontend/lib/settings.ts)):** Định nghĩa chuẩn mực TypeScript interfaces và cung cấp fetcher `getPublicSettings()`, `getPublicMenus()`, `getPublicSeo()` với cơ chế ISR (revalidate 60s) và Graceful Fallback đảm bảo không bao giờ bị gián đoạn hay crash UI.
- **Tích hợp Cấu hình chung (General Settings):** Đồng bộ Logo (`logoUrl`), Tên thương hiệu (`storeName`), Top Contact Bar (Hotline, SĐT, Giờ mở cửa, Badge giao nhanh freeship), Thông tin liên hệ và Địa chỉ cửa hàng (`storeAddress`), Giờ làm việc (`workingHours`), Mã số thuế (`taxCode`), Bản quyền chân trang (`copyrightText`), Chế độ bảo trì hệ thống (`MaintenanceBanner`), và Thẻ Favicon/SEO Metadata động tại `app/layout.tsx`.
- **Tích hợp Menu Navigation động:** Hiển thị danh sách Header Menu theo thứ tự sắp xếp (`order`), hỗ trợ Dropdown Submenu mượt mà khi hover, cờ mở tab mới `openInNewTab`, Mobile Drawer Menu, và 3 cột liên kết Footer (`FOOTER_COL1`, `FOOTER_COL2`, `FOOTER_COL3`) kèm liên kết Mạng xã hội (`seo`).
- **Đồng bộ Toàn Bộ Storefront:** Đã tích hợp trọn vẹn vào `StorefrontShell`, `Header`, `Footer`, `CheckoutHeader`, `CheckoutFooter`, `HomePage`, `ProductsPage`, `ProductDetailPage`, `CategoriesPage`, `OrderDetailPage`, `ProfilePage`, `AuthLayout`, và `CheckoutPage`. Build thành công 100%, 0 lỗi TypeScript (`npx tsc --noEmit`).

## [2026-08-22] Hoàn thành Kéo thả Sắp xếp Menu, Mạng xã hội Frontend & Cấu hình Dynamic SMTP
- **Kéo thả Sắp xếp Menu ([menu-repeater-manager.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/settings/components/repeaters/menu-repeater-manager.tsx) & [menu-item-row.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/settings/components/repeaters/menu-item-row.tsx)):** Nâng cấp hiệu ứng kéo thả mượt mà với drag handle, visual placeholder highlight, auto-save vị trí tức thì và quản lý Menu con (Sub-menus Repeater) trong [menu-modal-form.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/settings/components/modals/menu-modal-form.tsx).
- **Tích hợp Thông tin & Mạng xã hội ra Frontend:** Xây dựng Widget nổi [FloatingContactWidget](file:///d:/vibe_coding/ecommerce-platform/app/frontend/components/layout/floating-contact-widget.tsx) (gọi Hotline, chat Zalo, Facebook, Back to top), nâng cấp trang Liên hệ & Hỗ trợ [support/page.tsx](file:///d:/vibe_coding/ecommerce-platform/app/frontend/app/%28support%29/%5Bpage%5D/page.tsx) hiển thị chi tiết mọi thông tin và kênh MXH từ Settings, tích hợp Google Site Verification, GA4 Analytics, Canonical, Robots và Custom Scripts trong [layout.tsx](file:///d:/vibe_coding/ecommerce-platform/app/frontend/app/layout.tsx).
- **Xử lý Cấu hình Dynamic SMTP ([mail.service.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/mail/mail.service.ts)):** Nâng cấp `MailService` đọc cấu hình SMTP động từ DB `system_settings` (key `email`) kèm cơ chế caching transporter hash, gửi email theo đúng credentials Admin thiết lập, hỗ trợ toggle `enableWelcomeMail` và gửi cảnh báo đơn hàng mới cho `adminAlertEmail`. Build thành công 100%, 0 lỗi TypeScript trên cả 3 dự án (`npx tsc --noEmit`).

## [2026-08-22] Khắc phục Dữ liệu Động & Phân quyền Chi Tiết Nhân viên (Full-stack Admin Staffs)
- **Xử lý Async Params Next.js 15+ ([staffs/[id]/page.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/app/%28dashboard%29/staffs/%5Bid%5D/page.tsx)):** Khắc phục triệt để lỗi `params` Promise không được await khiến `staffId` bị `undefined`. Giờ đây trang `/staffs/[id]` nạp chính xác 100% dữ liệu nhân viên từ Backend API `GET /api/v1/admin/staffs/:id`.
- **Động hóa Phân quyền & Nhóm Vai trò ([staff-role-permissions-card.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/staffs/components/cards/staff-role-permissions-card.tsx) & [assign-staff-role-modal.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/staffs/components/modals/assign-staff-role-modal.tsx)):** Kết nối dữ liệu thực tế từ DB MySQL (Nhóm quyền kế thừa `inheritedPermissions` & Đặc quyền cấp riêng `customPermissions`), nâng cấp Modal phân quyền vai trò tải danh sách Role Groups động từ Backend API `GET /api/v1/admin/role-groups`, hỗ trợ chuyển đổi vai trò ADMIN/STAFF và gán nhóm quyền qua `PATCH /api/v1/admin/staffs/:id/role-group`.
- **Cập nhật Thông tin Nhân sự ([edit-staff-profile-modal.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/staffs/components/modals/edit-staff-profile-modal.tsx)):** Thay thế cảnh báo tĩnh bằng Modal cập nhật Họ tên, SĐT, Ghi chú nội bộ thực tế kết nối API `PATCH /api/v1/admin/staffs/:id`.
- **Nâng cấp Modal Tạo Nhân viên ([create-staff-modal.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/staffs/components/modals/create-staff-modal.tsx)):** Tự động tải danh sách Role Groups khi tạo nhân viên mới giúp gán nhóm quyền ngay từ đầu.
- **Tối ưu Bảng Nhân sự ([staff-table.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/staffs/components/staff-table.tsx)):** Hỗ trợ thao tác nhanh đổi vai trò/nhóm quyền, thiết lập đặc quyền và khóa/mở khóa tài khoản ngay trên từng dòng. Build thành công 100%, 0 lỗi TypeScript trên cả 3 dự án (`npx tsc --noEmit`).

## [2026-08-22] Đồng bộ Thời gian Đăng nhập & Chặn Tuyệt Đối Tài Khoản Bị Khóa
- **Cập nhật `lastLoginAt` Đồng Bộ ([auth.service.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/auth/auth.service.ts)):** Chuyển lệnh cập nhật `lastLoginAt` trong hàm `login` sang cơ chế `await` đồng bộ trực tiếp vào MySQL Database và trả về `user.lastLoginAt` chính xác 100% trong response.
- **Hiển thị Trạng thái Đăng nhập ([staff-profile-card.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/staffs/components/cards/staff-profile-card.tsx)):** Luôn hiển thị mục Hoạt động gần nhất, tự động định dạng ngày giờ Việt Nam hoặc hiển thị nhãn *"Chưa từng đăng nhập"* nếu người dùng chưa có lượt đăng nhập nào.
- **Chặn Tuyệt Đối Tài Khoản Bị Khóa Trên Toàn Hệ Thống:**
  - **Middleware & Guard ([jwt.strategy.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/auth/strategies/jwt.strategy.ts)):** Bổ sung kiểm tra `auth:blocked_at:<userId>` trên Redis và trạng thái `isActive: false` trong MySQL cho **MỌI REQUEST** được bảo vệ bằng JWT (Profile, Đổi mật khẩu, Sổ địa chỉ, Thông báo, Lịch sử đơn hàng, Admin Dashboard).
  - **Đăng nhập & Refresh Token ([auth.service.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/auth/auth.service.ts)):** Chặn đứng request login và refresh token nếu `isActive === false`, lập tức xóa sạch toàn bộ phiên `auth:refresh:<userId>:*` trên Redis.
  - **Tạo Đơn Hàng & Giỏ Hàng ([orders.service.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/orders/orders.service.ts) & [cart.service.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/cart/cart.service.ts)):** Chặn hoàn toàn thao tác tạo đơn hoặc tương tác giỏ hàng nếu `userId` hoặc `customerInfo.email` thuộc tài khoản bị khóa.

## [2026-08-22] Hoàn Thiện & Rà Soát Toàn Diện Hệ Thống Phân Quyền (Full-stack RBAC)
- **Tầng Backend (NestJS, Redis, Prisma):**
  - **PermissionsGuard & Decorator ([permissions.guard.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/auth/guards/permissions.guard.ts) & [permissions.decorator.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/auth/decorators/permissions.decorator.ts)):** Xây dựng Guard kiểm tra quyền động với bộ đệm Redis `auth:perms:user:<id>` (TTL 3600s), tự động tính toán tổng hợp quyền kế thừa từ Nhóm quyền (`roleGroup`) và Đặc quyền bổ sung (`customPermissions`).
  - **Phân quyền chi tiết 100% Admin Controllers:**
    - **Sản phẩm ([admin-products.controller.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/products/admin-products.controller.ts)):** `product.view`, `product.manage`.
    - **Danh mục ([admin-categories.controller.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/categories/admin-categories.controller.ts)):** `category.manage`, `product.view`.
    - **Đơn hàng ([admin-orders.controller.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/orders/admin-orders.controller.ts)):** `order.view`, `order.update_status`, `payment.confirm`, `report.export`.
    - **Khách hàng ([admin-customers.controller.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/customers/admin-customers.controller.ts)):** `customer.view`, `customer.manage`.
    - **Banners ([admin-banners.controller.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/banners/admin-banners.controller.ts)):** `banner.manage`.
    - **Thiết lập ([admin-settings.controller.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/settings/admin-settings.controller.ts)):** `setting.manage`.
    - **Nhân sự & Nhóm quyền ([admin-staffs.controller.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/staffs/admin-staffs.controller.ts) & [admin-role-groups.controller.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/staffs/admin-role-groups.controller.ts)):** Bảo vệ cấp cao nhất chỉ dành riêng cho Quản trị viên tối cao (`ADMIN`).
- **Tầng Frontend Dashboard (Next.js):**
  - **Custom Hook & Helper ([use-permissions.ts](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/hooks/use-permissions.ts)):** Cung cấp các hàm `hasPermission()`, `hasAnyPermission()`, `hasAllPermissions()`, `isAdmin`, `isStaff`.
  - **Component Guard Declarative ([can.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/components/auth/can.tsx)):** Cho phép ẩn/hiện nút hành động (Tạo mới, Chỉnh sửa, Xóa, Cập nhật trạng thái) theo quyền.
  - **Menu Điều hướng Thông minh ([sidebar-nav.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/components/layout/sidebar-nav.tsx)):** Tự động lọc ẩn các mục menu mà nhân viên không có quyền truy cập, hỗ trợ `permissionsRequired: ['setting.manage', 'banner.manage']` cho phép nhân viên có quyền Banner/Settings xem và thao tác tab Banner Repeater trong Cài đặt hệ thống. Build thành công 100%, 0 lỗi TypeScript trên cả 3 dự án (`npx tsc --noEmit`).

## [2026-08-22] Nâng Cấp Toàn Diện Màn Hình Admin Dashboard (Stats, Area Chart, Deals Details)
- **Thống kê 4 thẻ chỉ số theo Figma ([dashboard-stats-cards.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/dashboard/components/dashboard-stats-cards.tsx)):** Hiển thị Total User, Total Order, Total Sales, Total Pending với icon màu sắc chuẩn (`bg-[#E5EFFF]`, `bg-[#FFF3D6]`, `bg-[#D9F7E8]`, `bg-[#FFDEDF]`) và chỉ số % tăng/giảm thời gian thực.
- **Biểu đồ Area Chart Doanh Thu ([sales-area-chart.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/dashboard/components/sales-area-chart.tsx)):** Vẽ đường cong Bézier mượt mà kết hợp gradient màu xanh `#4880FF`, hỗ trợ bộ lọc 7 ngày / 30 ngày / 12 tháng, cùng tooltip tương tác hiển thị chính xác doanh thu và số lượng đơn hàng.
- **Bảng Deals Details Đơn Hàng Mới Nhất ([recent-deals-table.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/dashboard/components/recent-deals-table.tsx)):** Hiển thị chi tiết đơn hàng với thumbnail ảnh sản phẩm, tên món, mã đơn, địa chỉ giao hàng, thời gian tạo, số lượng món (piece), tổng tiền và nhãn trạng thái bo tròn chuẩn style Figma (Delivered, Pending, Rejected, Processing, Shipping, Confirmed).
- **Backend API Tổng Quan ([dashboard.service.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/dashboard/dashboard.service.ts) & [dashboard-overview.interface.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/dashboard/interfaces/dashboard-overview.interface.ts)):** Cung cấp các phép tính aggregate chính xác cho 4 chỉ số thống kê, chuỗi thời gian doanh thu ngày/tháng và danh sách 10 đơn hàng mới nhất kèm items chi tiết. Build thành công 100%, 0 lỗi TypeScript trên cả Backend và Frontend (`npx tsc --noEmit`).

## [2026-08-22] Nâng Cấp Hệ Thống Thông Báo Realtime Cho Admin Dashboard
- **Tập trung vào 3 kịch bản nghiệp vụ trọng yếu:**
  1. **Đơn hàng mới (`NEW_ORDER`):** Tự động phát thông báo tới toàn bộ tài khoản Admin/Staff khi có đơn hàng mới được khởi tạo kèm mã đơn, tên khách và giá trị đơn hàng ([orders.service.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/orders/orders.service.ts)).
  2. **Khách hàng mới (`NEW_CUSTOMER`):** Tự động phát thông báo khi có người dùng đăng ký tài khoản thành công kèm tên và email ([auth.service.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/auth/auth.service.ts)).
  3. **Khách bấm "Đã chuyển khoản" (`PAYMENT_SUBMITTED`):** Tự động phát thông báo ngay khi khách hàng xác nhận đã chuyển khoản VietQR trên trang thanh toán, kèm link điều hướng sang chi tiết đơn hàng để Admin đối soát ([orders.service.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/orders/orders.service.ts)).
- **Frontend Admin Dashboard Popover & Hook ([notification-popover.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/notifications/components/notification-popover.tsx) & [use-admin-notifications.ts](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/notifications/hooks/use-admin-notifications.ts)):** Cập nhật chuông thông báo hiển thị badge đếm số lượng chưa đọc, popover hiển thị icon trực quan phân loại, mốc thời gian, nút "Đọc tất cả" và click điều hướng trực tiếp sang trang đơn hàng/khách hàng. Build thành công 100%, 0 lỗi TypeScript trên cả 3 dự án (`npx tsc --noEmit`).

## [2026-08-22] Nâng Cấp Modal Đặt Hàng Thành Công (COD Confirmation Modal)
- **Thiết kế khớp 100% bản vẽ hình ảnh cung cấp ([cod-confirmation-modal.tsx](file:///d:/vibe_coding/ecommerce-platform/app/frontend/components/checkout/modals/cod-confirmation-modal.tsx)):**
  - **Biểu tượng xe tải giao hàng đỏ tròn:** Sử dụng SVG Truck vector sắc nét trên nền đỏ tròn `bg-[#D92D4B]`.
  - **Tiêu đề & Chúc mừng:** Dòng chữ `Đặt hàng thành công! 🎉` nổi bật.
  - **Mã đơn hàng:** Hiển thị mã đơn dạng cam đậm `text-[#FF6B00]` kích thước lớn `text-2xl` dễ nhìn.
  - **Khung thông tin hướng dẫn shipper:** Hộp nền xám `bg-[#F1F4F9]` bo góc `rounded-2xl` với icon `ⓘ` và highlight nhấn mạnh `cho shipper`.
  - **Nút CTA hành động:** Nút lớn `bg-[#C84B0E]` với nội dung `"Xem chi tiết đơn hàng"` điều hướng thẳng tới trang chi tiết đơn hàng vừa tạo ([checkout-container.tsx](file:///d:/vibe_coding/ecommerce-platform/app/frontend/components/checkout/checkout-container.tsx)). Build thành công 100%, 0 lỗi TypeScript.

## [2026-08-23] Hoàn thành Tính năng Global Search (Command Palette / Quick Omnisearch) Admin Dashboard Full-stack
- **Quy hoạch & Kiến trúc:** Phân tách rõ tầng Global Search toàn cục trên Header (`Ctrl + K` / `Cmd + K`) và In-Page Table Filter tại từng màn hình danh mục/đơn hàng/sản phẩm.
- **Backend API & Service ([global-search.dto.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/dashboard/dto/global-search.dto.ts), [dashboard.service.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/dashboard/dashboard.service.ts), [dashboard.controller.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/dashboard/dashboard.controller.ts)):** Mở endpoint `GET /api/v1/admin/dashboard/search/global` bảo mật qua `JwtAuthGuard` & `@Roles(ADMIN, STAFF)`. Truy vấn song song bằng `Promise.all()` trên các bảng `Order`, `Product`, `User` (Khách hàng & Nhân viên), `Category` và format dữ liệu chuẩn mực.
- **Frontend Dashboard Command Palette ([use-global-search.ts](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/search/hooks/use-global-search.ts), [global-search-modal.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/search/components/global-search-modal.tsx), [admin-search-bar.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/components/layout/admin-search-bar.tsx)):**
  - Hỗ trợ phím tắt toàn hệ thống `Ctrl + K` / `Cmd + K`, `ESC` để đóng và phím `↑` / `↓` / `Enter` để điều hướng danh sách kết quả.
  - Tối ưu hiệu năng với `useDebounce` 300ms.
  - Gom nhóm kết quả trực quan (Đơn hàng, Sản phẩm, Khách hàng, Danh mục, Nhân viên, Quick Actions) kèm highlight từ khóa (`<mark>`).
  - Lưu và quản lý lịch sử tìm kiếm gần đây trong `localStorage`.
  - Xử lý trọn vẹn 3 trạng thái Loading (Spinner), Error và Empty state. Build thành công 100%, 0 lỗi TypeScript trên cả Backend và Frontend (`npx tsc --noEmit`).

## [2026-08-23] Hoàn thành Trang Tìm kiếm Toàn diện & Nâng cấp Tìm kiếm Linh hoạt (Full-stack Search)
- **Quy hoạch & Endpoint API:** Xuất bản Backend Plan ([07-global-search-plan.md](file:///d:/vibe_coding/ecommerce-platform/.docs/backend-plans/dashboard/07-global-search-plan.md)) và tài liệu endpoint ([.docs/endpoint-apis/07-global-search-plan.md](file:///d:/vibe_coding/ecommerce-platform/.docs/endpoint-apis/07-global-search-plan.md)).
- **Database & Chỉ mục:** Thêm các Index `idx_category_name`, `idx_user_role_fullname`, `idx_order_customer_name` vào Prisma Schema ([schema.prisma](file:///d:/vibe_coding/ecommerce-platform/app/backend/prisma/schema.prisma)) và nạp bộ sản phẩm công nghệ ([seed-tech.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/prisma/seed-tech.ts)).
- **Thuật toán Backend:** Nâng cấp tìm kiếm Tiếng Việt không dấu (`removeVietnameseTones`), đa từ khóa rời rạc và chuẩn hóa URL chi tiết chính xác (`/products/:id/edit`, `/orders/:id`, `/customers/:id`, `/staffs/:id`).
- **Trang Tìm kiếm Chuyên sâu ([/search](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/app/%28dashboard%29/search/page.tsx)):** Xây dựng trang kết quả tìm kiếm với bộ lọc tab phân loại (Tất cả, Đơn hàng, Sản phẩm, Khách hàng, Danh mục, Nhân sự, Tác vụ nhanh), đồng bộ URL search params, xử lý riêng biệt Empty state theo từng tab và highlight từ khóa. 0 lỗi TypeScript trên cả 3 dự án (`npx tsc --noEmit`).

## [2026-08-23] Hoàn thành Tính năng Chỉnh Sửa Nhanh Khách Hàng (Quick Edit Customer) Ngoài Listing Full-stack
- **Backend API & Data Sync ([update-customer.dto.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/customers/dto/update-customer.dto.ts), [admin-customers.service.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/customers/admin-customers.service.ts)):**
  - Bổ sung trường `status` (`ACTIVE`, `BLOCKED`, `INACTIVE`) vào `UpdateCustomerDto`.
  - Cập nhật hàm `update`: Hỗ trợ lưu đồng thời `fullName`, `email`, `phone`, `status`, `notes` cho Khách thành viên (`REGISTERED`) và tự động thu hồi token trên Redis nếu bị khóa (`BLOCKED`).
  - Hỗ trợ Khách hàng vãng lai (`GUEST`): Cập nhật đồng bộ thông tin `customerName`, `customerEmail`, `customerPhone` trong tất cả các đơn hàng thuộc về định danh khách vãng lai trong MySQL và lưu `notes` vào Redis (`customer:notes:guest:${identifier}`). Tự động xóa cache Redis thống kê.
- **Frontend Admin Dashboard ([edit-customer-modal.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/customers/components/edit-customer-modal.tsx), [customers-api.ts](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/customers/api/customers-api.ts), [customer-table-row.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/customers/components/customer-table-row.tsx)):**
  - Tối ưu modal Chỉnh sửa nhanh: Tự động tải `notes` và dữ liệu mới nhất từ backend khi mở modal.
  - Hỗ trợ đổi nhanh trạng thái tài khoản (Đang hoạt động / Tạm khóa), phân biệt rõ badge khách đăng ký vs khách vãng lai.
  - Gửi trọn vẹn payload `{ fullName, email, phone, status, notes }` qua `adminFetch`, tự động làm mới bảng danh sách và hiển thị Toast phản hồi. 0 lỗi TypeScript (`npx tsc --noEmit`).

## [2026-08-23] Hoàn thành Quản lý Hồ sơ Cá nhân, Đổi mật khẩu & Hiển thị Rich Text HTML Sản phẩm
- **Quản lý Hồ sơ cá nhân & Đổi mật khẩu ([ProfilePageClient](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/profile/components/profile-page-client.tsx), [ProfileInfoForm](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/profile/components/profile-info-form.tsx), [ChangePasswordForm](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/profile/components/change-password-form.tsx)):**
  - Tạo trang `/profile` và `/dashboard/profile` với giao diện 2 tab trực quan.
  - Tab 1: Cập nhật Avatar (hỗ trợ upload ảnh/file), Họ và tên, Số điện thoại, xem Email và danh sách Quyền hạn (Permissions). Đồng bộ tức thì lên Header và Dropdown.
  - Tab 2: Đổi mật khẩu bảo mật (kiểm tra độ mạnh mật khẩu, checklist quy chuẩn an toàn). Khi đổi thành công, tự động thu hồi toàn bộ token trên Redis và điều hướng về `/login`.
- **Render Rich Text HTML cho Mô tả Sản phẩm Frontend ([tiptap-to-html.ts](file:///d:/vibe_coding/ecommerce-platform/app/frontend/lib/tiptap-to-html.ts), [product-info.tsx](file:///d:/vibe_coding/ecommerce-platform/app/frontend/components/product-detail/product-info.tsx), [product-tabs.tsx](file:///d:/vibe_coding/ecommerce-platform/app/frontend/components/product-detail/product-tabs.tsx)):**
  - Chuyển đổi dữ liệu TipTap/ProseMirror JSON (`shortDescription`, `longDescription`) sang định dạng HTML chuẩn.
  - Thêm CSS layer `.prose` và `.prose-sm` trong `globals.css` để khắc phục triệt để Tailwind CSS v4 reset làm mất định dạng (headings, lists, bold, em, blockquote...).
- **Tối ưu Badge Trạng thái Sản phẩm & Danh mục ([product-status-badge.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/products/components/product-status-badge.tsx), [status-badge.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/categories/components/status-badge.tsx)):**
  - Thiết kế lại Badge trạng thái theo chuẩn hiện đại: viền mềm, màu pastel thanh thoát, tích hợp hiệu ứng pulsing dot (chấm phát sáng động cho trạng thái Active).
  - Thêm `whitespace-nowrap` chống hiện tượng vỡ/gãy dòng chữ ("Đang bán"). 0 lỗi TypeScript trên cả 3 dự án.
- **Rà soát & Tinh gọn Sidebar Admin Dashboard ([sidebar-nav.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/components/layout/sidebar-nav.tsx)):**
  - Loại bỏ toàn bộ các menu giả/template Figma không tồn tại trong hệ thống: `Favorites`, `Inbox`, `Product Stock` (đã nằm trong Sản phẩm), `Pricing`, `Calendar`, `To-Do`, `Team`, `UI Elements`.
  - Cấu trúc lại 2 nhóm menu chuẩn Enterprise:
    - **Quản lý kinh doanh:** `Dashboard`, `Đơn hàng` (/orders), `Sản phẩm` (/products), `Danh mục` (/categories), `Khách hàng` (/customers).
    - **Hệ thống & Cài đặt:** `Nhân sự & Phân quyền` (/staffs), `Cài đặt hệ thống` (/settings), `Hồ sơ cá nhân` (/profile).
- **Hiển Thị Số Lượng Đơn Hàng Chưa Xử Lý Thời Gian Thực ([sidebar-nav.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/components/layout/sidebar-nav.tsx), [sidebar-nav-item.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/components/layout/sidebar-nav-item.tsx), [order-stats.store.ts](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/store/order-stats.store.ts)):**
  - Xây dựng `useOrderStatsStore` kết nối trực tiếp với backend summary stats (`pendingCount`).
  - Gắn badge số lượng đơn hàng chưa xử lý (`PENDING`) trực tiếp vào menu "Đơn hàng" trên Sidebar:
    - Khi Sidebar mở rộng: Hiển thị pill badge số lượng nổi bật (`bg-amber-500 text-white`).
    - Khi Sidebar thu gọn: Hiển thị notification dot ở góc icon.
  - Tự động đồng bộ số lượng tức thì mỗi khi nhân viên/admin cập nhật trạng thái đơn hàng và tự động làm mới định kỳ mỗi 30s. 0 lỗi TypeScript trên cả 3 dự án (`npx tsc --noEmit`).
- **Đồng Bộ Trạng Thái Đơn Hàng & Xác Nhận Nhanh Không Cần F5 ([order-list-page-client.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/orders/components/order-list-page-client.tsx), [order-detail-container.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/orders/components/order-detail-container.tsx), [order-detail-header.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/orders/components/order-detail-header.tsx), [order-table-row.tsx](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/orders/components/order-table-row.tsx), [admin-api.ts](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/lib/admin-api.ts)):**
  - Cấu hình `cache: 'no-store'` trong `adminFetchResponse` ngăn trình duyệt giữ cache dữ liệu API cũ.
  - Tích hợp **Optimistic UI Updates** trên cả danh sách đơn hàng và trang chi tiết đơn: Khi bấm "Xác nhận", trạng thái đơn hàng và badge lập tức đổi sang `CONFIRMED` ngay trên màn hình mà không cần tải lại trang.
  - Bổ sung nút **Xác nhận đơn hàng nhanh (1-click)** trực tiếp tại hàng bảng đơn và trên thanh tiêu đề chi tiết đơn khi đơn ở trạng thái `PENDING`.
  - Tự động gọi đồng bộ `useOrderStatsStore.getState().fetchPendingCount()` giảm ngay số lượng đơn chưa xử lý trên Sidebar.

## [2026-08-23] Bổ sung Chọn Loại Khách Hàng Khi Tạo Mới & Chuyển Đổi Khách Vãng Lai Thành Khách Thành Viên
- **Bộ Chọn Loại Khách Hàng Khi Tạo Mới ([CreateCustomerModal](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/customers/components/create-customer-modal.tsx)):**
  - Tích hợp 2 tab lựa chọn: **Khách Thành Viên** (Yêu cầu Họ tên, Email, SĐT, Mật khẩu khởi tạo, Địa chỉ) và **Khách Vãng Lai** (Họ tên, SĐT/Email, Ghi chú, Địa chỉ - không yêu cầu mật khẩu).
  - Tự động điều chỉnh quy tắc validate và trường nhập linh hoạt theo loại khách hàng được chọn.
- **Chuyển Đổi Khách Vãng Lai Thành Khách Thành Viên ([EditCustomerModal](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/customers/components/edit-customer-modal.tsx), [CustomerDetailContainer](file:///d:/vibe_coding/ecommerce-platform/app/dash/my-app/features/customers/components/customer-detail-container.tsx)):**
  - Cho phép Admin chuyển đổi loại tài khoản từ `Khách vãng lai` sang `Khách thành viên` ngay trong popup chỉnh sửa nhanh.
  - Hiển thị banner hướng dẫn, ô nhập mật khẩu khởi tạo (mặc định gợi ý `Password123`) và thiết lập trạng thái tài khoản.
  - Tự động điều hướng URL sang `/customers/[newUserId]` khi ID khách hàng thay đổi.
- **Backend API & Data Synchronization ([admin-customers.service.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/customers/admin-customers.service.ts), [create-customer.dto.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/customers/dto/create-customer.dto.ts), [update-customer.dto.ts](file:///d:/vibe_coding/ecommerce-platform/app/backend/src/customers/dto/update-customer.dto.ts)):**
  - Endpoint `POST /api/v1/admin/customers`: Hỗ trợ tạo `User` (thành viên) hoặc lưu hồ sơ vào Redis (vãng lai).
  - Endpoint `PATCH /api/v1/admin/customers/:id`: Khi nhận `type: 'REGISTERED'` cho khách vãng lai, hệ thống tự động:
    1. Kiểm tra tính duy nhất của Email và mã hóa mật khẩu `bcrypt` 12 vòng.
    2. Tạo bản ghi `User` mới với `role: 'CUSTOMER'`.
    3. Cập nhật `order.userId = newUser.id` cho tất cả đơn hàng trong quá khứ của khách hàng này.
    4. Di chuyển toàn bộ sổ địa chỉ (từ Redis & Orders) sang bảng `Address` của `newUser`.
    5. Xóa bỏ các key rác của khách vãng lai trên Redis và xóa cache thống kê. 0 lỗi TypeScript trên cả 3 dự án (`npx tsc --noEmit`).

## [2026-08-23] Hoàn thành Hệ Thống Quản Lý Media & Trình Soạn Thảo WYSIWYG Visual Editor
- **Hệ thống Quản lý Media ([MediaManagerModal](file:///vibe_coding/ecommerce-platform/app/dash/my-app/features/media/components/media-manager-modal.tsx), [MediaPageClient](file:///vibe_coding/ecommerce-platform/app/dash/my-app/features/media/components/media-page-client.tsx), [EditMediaModal](file:///vibe_coding/ecommerce-platform/app/dash/my-app/features/media/components/edit-media-modal.tsx), [MediaPreviewModal](file:///vibe_coding/ecommerce-platform/app/dash/my-app/features/media/components/media-preview-modal.tsx)):**
  - Thiết kế giao diện lưới vuông (Square Grid) trực quan, bo góc mềm mại (`rounded-2xl`) đồng bộ 100% với mockup.
  - Đầy đủ tính năng: Tải ảnh mới (Drag-Drop / File Picker), Xem danh sách phân trang và tìm kiếm realtime debounced.
  - Xem ảnh phóng to (Lightbox Zoom), Sửa tên file / thông tin ảnh (Rename & Metadata sync), Xóa ảnh an toàn kèm cảnh báo nếu đang được liên kết trong sản phẩm / danh mục.
  - Tạo trang Quản lý Media độc lập (`/media`) trên Sidebar Admin Dashboard và Popup Picker tích hợp trong Form sản phẩm và Trình soạn thảo.
- **Trình Soạn Thảo WYSIWYG Visual Editor ([JSONRichEditor](file:///vibe_coding/ecommerce-platform/app/dash/my-app/features/products/components/rich-editor/json-rich-editor.tsx)):**
  - Hiển thị trực quan hình ảnh thật 100% trong khung soạn thảo, loại bỏ hoàn toàn hiển thị mã raw markdown thô.
  - Thanh điều khiển nổi khi chọn ảnh: Đổi kích thước nhanh (`25%`, `50%`, `75%`, `100%`), Căn lề (`Trái`, `Giữa`, `Phải`), Di chuyển nhanh Lên/Xuống (`Move Up/Down`), Cắt (`Ctrl+X`), Sao chép (`Ctrl+C`), Dán ảnh (`Ctrl+V`), Xóa ảnh.
  - Nhấp 1 lần (Single Click) chọn ảnh và hiển thị viền xanh outline riêng biệt; Nhấp đúp chuột (Double Click) mở Modal Cài đặt Chi tiết (Alt, Title, Link).
  - Đồng bộ hai chiều TipTap JSON Schema (`domToTipTap` & `tiptapToEditorHTML`), hiển thị tương thích hoàn toàn sang Storefront (`tiptap-to-html.ts`). 0 lỗi TypeScript trên cả 3 dự án (`npx tsc --noEmit`).

## [2026-08-27] Hoàn thành Module Blog & Tin Tức Full-stack & Database Seeding
- **Prisma Schema & Database:** Thêm enum `PostStatus`, các models `PostCategory`, `Post`, `Tag`, `PostTag`, `PostProduct`, cập nhật quan hệ với `User` và `Product`, đồng bộ thành công MySQL DB qua `npx prisma db push`.
- **Backend APIs & Schedulers (`apps/backend/src/blog`):**
  - Public Storefront Endpoints: `GET /api/v1/blog/categories` (cache Redis 30p), `GET /api/v1/blog/posts` (phân trang, search, filter), `GET /api/v1/blog/posts/:slug`, `POST /api/v1/blog/posts/:slug/view` (atomic Redis counter + rate limiter).
  - Admin Dashboard Endpoints: Quản trị CRUD bài viết, chuyên mục, hỗ trợ lên lịch xuất bản và tự động xóa cache Redis.
  - Schedulers: Batch sync views từ Redis về MySQL mỗi 5 phút và tự động xuất bản bài viết theo lịch mỗi 1 phút.
- **Frontend Integration (`apps/frontend`):**
  - Tạo `lib/blog.ts` kết nối trực tiếp API Backend, cập nhật `app/blog/page.tsx` và `app/blog/[slug]/page.tsx` với dynamic metadata SEO, schema JSON-LD, trích xuất mục lục (TOC) tự động từ TipTap doc và component `PostViewTracker` ghi nhận lượt xem.
- **Database Seeding (`prisma/seed.ts`):**
  - Seed thành công 4 Blog Categories, 7 Hashtags, 5 Bài viết mẫu chất lượng cao kèm TipTap JSON blocks, SEO metadata và liên kết Cross-selling sản phẩm vào MySQL database. 0 lỗi TypeScript trên toàn bộ hệ thống (`npx tsc --noEmit`).

## [2026-08-27] Hoàn thành UI Module Quản lý Blog (Admin Dashboard — Blog Feature)
- **Kiến trúc & Types:** Tạo đầy đủ TypeScript interfaces tại `features/blog/types/` (`tiptap.types.ts`, `blog.types.ts`, `api.types.ts`) và mock data tại `features/blog/data/mock-blog-data.ts`.
- **Trang Danh sách Bài viết (`/blog`):** Xây dựng hoàn chỉnh `BlogListPageClient` (Smart Container, useState + useDebounce 300ms, client-side filter/sort/pagination), `BlogPageHeader`, `BlogFilterBar` (Search + Category + Status + Sort), `BlogTable`, `BlogTableRow` (Thumbnail 16:9, Category badge, Author avatar, Views, Status badge, Action buttons), `BlogStatusBadge` (4 trạng thái PUBLISHED/SCHEDULED/DRAFT/ARCHIVED), `BlogPagination`, `DeletePostConfirmModal`.
- **Trang Soạn thảo (`/blog/create` & `/blog/[id]/edit`):** Xây dựng `BlogFormContainer` (Smart), `BlogFormHeader`, `BlogFormLayout` (2-column grid sticky), `BlogGeneralSection` (Title + Auto-slug + Summary), `BlogEditorSection` (Tái sử dụng `JSONRichEditor` từ products feature), `BlogCrossSellSection` (Debounced 300ms product search + reorder), `BlogPublishingSection` (Status radio + Scheduled DatePicker), `BlogCategoryTagSection` (Multi-select tags), `BlogMediaSection` (16:9 thumbnail dropzone + URL input), `BlogSeoSection` (Meta title/desc với progress bar + `GoogleSerpPreviewCard`).
- **Trang Chuyên mục (`/blog/categories`):** Xây dựng `BlogCategoriesPageClient`, `BlogCategoryPageHeader`, `BlogCategoryTable`, `BlogCategoryTableRow` (Icon, Tên/Slug, Mô tả, Số bài, Thứ tự, Active toggle, Actions), `CategoryFormModal` (Create/Edit, Emoji picker, Auto-slug, Active switch), `DeleteCategoryConfirmModal`.
- **Pages (Server Components):** `app/(dashboard)/blog/page.tsx`, `blog/create/page.tsx`, `blog/[id]/edit/page.tsx`, `blog/categories/page.tsx`.
- **Sidebar:** Thêm mục `Blog & Bài viết` (icon `NotebookPen`) vào `sidebar-nav.tsx`.
- **Tuân thủ:** 100% Server Components cho pages, Client Components chỉ khi cần hook/event, `useDebounce` bắt buộc cho search, tái sử dụng `JSONRichEditor` từ products (Luật thép), 0 lỗi TypeScript (`npx tsc --noEmit`).

## [2026-08-27] Hoàn thành Backend API & Tích hợp Full-stack Quản lý Blog (Admin Dashboard Blog Feature)
- **Database Schema (`prisma/schema.prisma`):** Hoàn thiện các models `PostCategory`, `Post`, `Tag`, `PostTag`, `PostProduct`, enum `PostStatus`, đánh indexes tối ưu `idx_post_slug`, `idx_post_status_published`, `idx_post_category_status`, `idx_post_author`, `idx_post_scheduled_scan`, `idx_post_title`.
- **Backend APIs & Service (`app/backend/src/blog`):**
  - Xây dựng hoàn chỉnh 12 RESTful API Endpoints cho Admin Blog: Lấy danh sách bài viết phân trang + tìm kiếm + lọc (`GET /api/v1/admin/blog/posts`), chi tiết bài viết (`GET /:id`), tạo mới (`POST`), cập nhật (`PUT`/`PATCH`), đổi trạng thái nhanh (`PATCH /:id/status`), xóa bài viết + dọn dẹp file ảnh thumbnail thừa (`DELETE /:id`), upload thumbnail (`POST /upload-thumbnail`), CRUD chuyên mục bài viết (`GET`/`POST`/`PATCH`/`DELETE /categories`), tìm kiếm sản phẩm đính kèm (`GET /products/search-embed`).
  - Bảo mật bằng `@UseGuards(JwtAuthGuard, RolesGuard)` và `@Roles(Role.ADMIN, Role.STAFF)`.
  - Tích hợp tự động xóa cache Redis (`cache:v1:blog:*`) và bắn Webhook Next.js Revalidation.
- **Tích hợp Dashboard UI (`app/dash/my-app`):**
  - Xây dựng `lib/blog-api.ts` kết nối trực tiếp BFF Proxy và backend NestJS, loại bỏ 100% Mock Data.
  - Tích hợp API vào `BlogListPageClient` (SSR + Server-side pagination, search debounced 300ms, filter chuyên mục, filter trạng thái, xóa bài viết).
  - Tích hợp API vào `BlogFormContainer` (Load chi tiết bài viết khi edit theo `postId`, tạo mới / cập nhật bài viết, tìm kiếm live sản phẩm cross-sell qua API, upload file thumbnail trực tiếp từ máy tính hoặc dán link URL, điều hướng router sau khi lưu).
  - Tích hợp API vào `BlogCategoriesPageClient` (Hiển thị danh sách chuyên mục thật kèm số lượng bài viết `postCount`, tạo mới, cập nhật, đổi trạng thái active thời gian thực, xóa chuyên mục có chặn an toàn nếu còn bài viết).
- **Kiểm tra chất lượng:** 0 lỗi TypeScript trên cả 3 ứng dụng `app/backend`, `app/dash/my-app`, `app/frontend` (`npx tsc --noEmit`).

## [2026-08-27] Hoàn thành Tích hợp Phân quyền & Kiểm soát Nút Thao tác Blog (Permission Gates)
- **Cấu hình Menu & Quyền:** Gắn menu Blog & Bài viết (`sidebar-nav.tsx`) với `permissionRequired: 'blog.view'`.
- **Hệ thống Phân quyền:** Bổ sung nhóm quyền `BLOG` (`blog.view`, `blog.manage`, `blog.category_manage`) vào `SYSTEM_PERMISSIONS` (Backend) và `mock-staffs.ts` / `staff.types.ts` (Dashboard).
- **Permission Gates:** Tự động ẩn các nút "Viết bài mới", "Chuyên mục", "Sửa bài", "Xóa bài", "Lưu nháp / Xuất bản", "Thêm / Sửa / Xóa chuyên mục" và chuyển toggle active sang read-only khi tài khoản không có quyền tương ứng.

## [2026-08-27] Hoàn thành Thiết lập Skill Registry & Ánh xạ Extension Skills vào Workflows
- Tổng hợp toàn bộ 8 Extension Skills vào [`.agent/skill-registry.md`](file:///d:/vibe_coding/ecommerce-platform/.agent/skill-registry.md) kèm ma trận vai trò, quy chuẩn và điều kiện kích hoạt.
- Tích hợp tham chiếu đường dẫn `skill-registry.md` vào 2 workflows cốt lõi: [`execute-ui.md`](file:///d:/vibe_coding/ecommerce-platform/.agent/workflows/execute-ui.md) và [`execute-backend.md`](file:///d:/vibe_coding/ecommerce-platform/.agent/workflows/execute-backend.md).

## [2026-12-14] Rà soát bảo mật, đồng bộ API & Unit Tests toàn hệ thống
Kiểm tra đồng bộ Backend NestJS, Storefront và Admin Dashboard: vá lỗ hổng IDOR/SSRF/XSS/Path Traversal, đồng bộ Checkout/Cart/Blog Tags/RBAC/Logout BFF, bổ sung 3 bộ unit test bảo mật (23/23 tests PASS, `tsc --noEmit` 0 lỗi cả 3 app).

## [2026-12-14] Tối ưu tốc độ tải trang & chống giật chuyển trang toàn hệ thống
Tối ưu hiệu năng 3 tầng: cache Redis `dashboard:overview` 20s; bỏ wildcard import `lucide-react`, thêm `RouteProgressBar`, `loading.tsx`, lazy-load tab/editor và keep-previous-data cho bảng Dashboard; đưa `Header`/`Footer`/`CartDrawer`/`useAuthInit` Storefront lên root cố định, thêm `loading.tsx`, `Promise.all` + `cache()` + `scrollbar-gutter: stable`.
