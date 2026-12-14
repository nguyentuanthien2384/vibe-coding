# Kiến Trúc Frontend: Trang Chi Tiết Sản Phẩm (Product Detail Page)

## 1. PHÂN RÃ COMPONENT (COMPONENT TREE)

- `ProductDetailPage` **[SMART]**: Component trang chính, đóng vai trò Container, gọi API theo `slug` hoặc `id` từ URL để lấy chi tiết món ăn, thức uống và sản phẩm liên quan. Không cần bao gồm Header và Footer vì sử dụng layout chung từ `MasterLayout`.
  - `ProductDetailLayout` **[DUMB]**: Layout chính phân tách các phần theo cấu trúc từ trên xuống dưới.
    - `ProductTopSection` **[DUMB]**: Lưới bao ngoài chia 2 cột cho phần thông tin chính của sản phẩm.
      - `ProductLeftColumn` **[DUMB]**: Cột trái chứa thông tin định danh và hình ảnh.
        - `ProductTitle` **[DUMB]**: Tên sản phẩm (Hiển thị nổi bật, font lớn).
        - `ProductGallery` **[DUMB]**: Trình xem ảnh sản phẩm. Chứa 1 ảnh đại diện lớn và danh sách ảnh thư viện ngang hàng phía dưới. Các bức ảnh được bo góc mềm (`rounded-2xl`).
      - `ProductRightColumn` **[DUMB]**: Cột phải chứa thông tin thương mại và các hành động.
        - `ProductPricing` **[DUMB]**: Hiển thị giá tiền, có thể bao gồm giá gốc và nhãn/badge giảm giá dùng màu Đỏ mận (`bg-[#A63D40]` hoặc `text-[#A63D40]`).
        - `ProductShortDesc` **[DUMB]**: Đoạn văn tóm tắt, mô tả ngắn gọn về độ ngon/hấp dẫn của sản phẩm.
        - `ProductActions` **[DUMB]**: Nhóm các nút tương tác mua hàng (`rounded-2xl`).
          - `AddToCartButton` **[DUMB]**: Nút "Thêm vào giỏ", nổi bật với màu Cam thương hiệu (`bg-[#ff8c42]`). *(Shared UI)*
          - `BuyNowButton` **[DUMB]**: Nút "Mua ngay", điều hướng thẳng tới thanh toán.
    - `ProductBottomSection` **[DUMB]**: Phần hiển thị mở rộng phía dưới ảnh và thông tin giá.
      - `ProductLongDesc` **[DUMB]**: Bài viết mô tả chi tiết sản phẩm, nguyên liệu, hương vị...
      - `RelatedProducts` **[DUMB]**: Khối sản phẩm liên quan dàn dạng fullwidth, hiển thị 4 sản phẩm (grid-cols-4).
        - `ProductCard` **[DUMB]**: Thẻ sản phẩm tái sử dụng từ trang danh sách, chứa hình, tên, giá, nút thêm vào giỏ màu cam & badge giảm giá đỏ mận. *(Shared UI)*

## 2. QUẢN LÝ TRẠNG THÁI (STATE MANAGEMENT)

* **State cần đẩy lên URL (Routing):**
  - Path Params: ID hoặc Slug của sản phẩm (VD: `/products/[slug]`) giúp định tuyến và SEO hiệu quả.

* **State quản lý Local (`useState` / Custom Hooks):**
  - `activeImage` (string): State lưu trữ URL hình ảnh thư viện đang được người dùng chọn xem để phóng to lên làm ảnh đại diện.
  - `productData` (object): Chi tiết dữ liệu của sản phẩm đang hiển thị lấy từ fetch API (`useQuery`).
  - `relatedProducts` (array): Danh sách 4 sản phẩm liên quan.
  - `isLoading` (boolean): Trạng thái hiển thị Skeleton đợi tải nội dung (với cảm giác nhẹ tải siêu nhanh).

* **State quản lý Global (Zustand / Pinia / Redux):**
  - `cartItems` (array): Quản lý số lượng và danh sách món ăn đã bỏ vào giỏ hàng. Gọi hành động thêm khi user bấm "Thêm vào giỏ" hoặc "Mua ngay".

## 3. CẤU TRÚC DỮ LIỆU (DATA INTERFACES)

```typescript
// Dữ liệu chi tiết của một sản phẩm
export interface ProductDetail {
  id: string;
  slug: string;
  name: string; // Tên hiển thị bên cột trái
  price: number; // Giá bán hiện tại
  originalPrice?: number; // Giá gốc để hiển thị hiệu ứng giảm giá
  discountPercentage?: number; // % giảm, nhãn đỏ #A63D40
  shortDescription: string;
  longDescription: string;
  thumbnailUrl: string; // Ảnh đại diện chính
  galleryUrls: string[]; // Danh sách các ảnh bổ sung nạp từ Unsplash
}

// Props cho Component Gallery Ảnh [DUMB]
export interface ProductGalleryProps {
  primaryImage: string;
  galleryImages: string[];
  activeImage: string;
  onSelectImage: (imageUrl: string) => void;
}

// Props cho Khối Actions [DUMB]
export interface ProductActionsProps {
  product: ProductDetail;
  onAddToCart: (product: ProductDetail) => void;
  onBuyNow: (product: ProductDetail) => void;
}

// Props cho Khối Sản Phẩm Liên Quan [DUMB]
export interface RelatedProductsProps {
  products: ProductDetail[]; // Mảng chứa 4 item mock Unsplash
  onNavigateDetail: (slug: string) => void;
}
```
