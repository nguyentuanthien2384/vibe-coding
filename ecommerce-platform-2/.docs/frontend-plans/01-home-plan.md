## 1. PHÂN RÃ COMPONENT (COMPONENT TREE)

- `HomePage` **[SMART]**: Component cha, chịu trách nhiệm gọi API lấy dữ liệu banner, danh mục và sản phẩm nổi bật. Quản lý trạng thái loading toàn cục của trang.
  - `HeroBanner` **[DUMB]**: Nhận props là thông tin tiêu đề, sub-title và hàm xử lý sự kiện. Chỉ hiển thị giao diện và nút Call-to-Action.
  - `CategorySection` **[DUMB]**: Nhận mảng danh sách danh mục và hiển thị dạng hàng ngang.
    - `CategoryCard` **[DUMB] - *Tiềm năng: Shared UI***: Khối hiển thị hình ảnh/icon và tên của một danh mục cụ thể.
  - `FeaturedMenu` **[DUMB]**: Nhận mảng danh sách sản phẩm nổi bật và hiển thị chúng dưới dạng Grid.
    - `ProductCard` **[DUMB] - *Tiềm năng: Shared UI***: Thẻ hiển thị hình ảnh, tên món, giá tiền và chứa nút chọn mua (màu cam). Được tái sử dụng nhiều nơi (trang chi tiết, danh sách).
  - `SocialProofBanner` **[DUMB]**: Dải banner hiển thị câu chữ tĩnh chứng thực ("Hơn 500+ anh em dev..."), thông tin cấu hình tĩnh ở props.

## 2. QUẢN LÝ TRẠNG THÁI (STATE MANAGEMENT)

* **`isLoading` / `isError` (Trạng thái tải dữ liệu):** Quản lý cục bộ bằng `useState` tại `HomePage` nhằm hiển thị giao diện Skeleton, Loader hoặc lỗi báo thử lại trong lúc gọi API lấy trang chủ.
* **`categories` (Dữ liệu danh mục) & `featuredProducts` (Dữ liệu sản phẩm nổi bật):** Lưu ở cấp cục bộ bằng `useState` tại `HomePage` và truyền xuống các DUMB Component bên dưới dưới dạng Props.
* **`cartItems` (Danh sách sản phẩm trong giỏ hàng):** BẮT BUỘC sử dụng **Global State (Zustand hoặc Pinia)** vì dữ liệu thay đổi khi bấm nút "Thêm vào giỏ" sẽ cần được hiển thị ở góc Header hoặc trích xuất ở trang Thanh toán.
* **`searchQuery` hoặc `activeCategory` (Bộ lọc / Tìm kiếm):** NÊN đẩy lên **URL Query Parameters** (ví dụ: `?category=do-an-vat` hoặc `?search=kho-ga`). Việc này giúp người dùng copy/mở link sẽ vào thẳng kết quả đã được lọc từ trước.

## 3. CẤU TRÚC DỮ LIỆU (DATA INTERFACES)

```typescript
// Core Data Models
export interface Category {
  id: string;
  name: string;
  iconUrl: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  discountBadge?: string;
}

// Component Props Interfaces
export interface HeroBannerProps {
  title: string;
  subtitle: string;
  ctaText: string;
  onCtaClick: () => void;
}

export interface CategoryCardProps {
  category: Category;
  onClick: (categoryId: string) => void;
}

export interface ProductCardProps {
  product: Product;
  onAddToCart: (productId: string) => void;
}

export interface CategorySectionProps {
  categories: Category[];
  onCategoryClick: (categoryId: string) => void;
}

export interface FeaturedMenuProps {
  title: string;
  products: Product[];
  onAddToCart: (productId: string) => void;
}
```
