# Kiến Trúc Frontend: Trang Danh Sách Sản Phẩm (Product List Page)

## 1. PHÂN RÃ COMPONENT (COMPONENT TREE)

- `ProductListPage` **[SMART]**: Component trang chính, chịu trách nhiệm kết nối API lấy danh sách sản phẩm, đồng bộ hóa URL params và quản lý trạng thái hiển thị của module con.
  - `HeaderBanner` **[DUMB]**: Hiển thị ảnh quảng cáo lớn phủ chiều ngang (lấy qua unsplash).
  - `ProductCatalogLayout` **[DUMB]**: Layout chính chứa grid phân tách 2 vùng: Sidebar bộ lọc và Khối danh sách sản phẩm.
    - `FilterSidebar` **[DUMB]**: Cột bộ lọc tĩnh dọc theo bên trái. Việc ẩn/hiện được cha điều khiển qua Props.
      - `FilterCategory` **[DUMB]**: Khối tick chọn danh mục món ăn uống. *(Shared UI)*
      - `PriceRangeSlider` **[DUMB]**: Thanh kéo trượt chọn khoảng giá cả. *(Shared UI)*
    - `CatalogMain` **[DUMB]**: Vùng nội dung chính. Tự động dàn rộng thành 4 cột khi `FilterSidebar` bị ẩn.
      - `CatalogToolbar` **[DUMB]**: Thanh công cụ.
        - `SidebarToggleButton` **[DUMB]**: Nút bấm ẩn/hiện nhanh Sidebar giúp tập trung không gian hiển thị danh sách đồ ăn. *(Shared UI)*
        - `SortSelect` **[DUMB]**: Dropdown sắp xếp thứ tự hiển thị (Cập nhật mới, Giảm dần, Tăng dần, Nổi bật). *(Shared UI)*
      - `ProductGrid` **[DUMB]**: Lưới bao ngoài cho danh sách sản phẩm (Quy định grid-cols-4).
        - `ProductCard` **[DUMB]**: Thẻ chi tiết của một sản phẩm. Chứa hình ảnh, tên, giá bán. Thẻ được bo góc mềm (`rounded-2xl`), nút "Thêm vào giỏ" dùng màu cam (`bg-[#ff8c42]`), nhãn giảm giá đỏ (`bg-[#A63D40]`). *(Shared UI)*
      - `Pagination` **[DUMB]**: Điều hướng phân trang. *(Shared UI)*

## 2. QUẢN LÝ TRẠNG THÁI (STATE MANAGEMENT)

* **State cần đẩy lên URL Query Parameters (Khuyến khích tối đa để user dễ dàng Share hoặc Bookmark):**
  - `page` (number): Số trang đang truy cập hiện tại.
  - `sortBy` (string): Tiêu chí sắp xếp dữ liệu (`latest`, `price_asc`, `price_desc`, `featured`).
  - `category` (string | array): Tùy chọn lọc danh mục đang hoạt động.
  - `priceMin` / `priceMax` (number): Mức mức giá sàn và trần.

* **State quản lý Local (`useState` / Custom Hooks):**
  - `isSidebarOpen` (boolean): Trạng thái cất hoặc xuất hiện Sidebar bộ lọc bên trái. Được quản lý ở `ProductListPage`.
  - `productList` (array): Danh sách các sản phẩm đang được hiển thị lấy từ fetch API. Nên đẩy vào các hook cache như `useQuery` (Tanstack Query).
  - `isLoading` (boolean): Cờ trạng thái Skeleton loader chờ lấy dữ liệu đồ ăn.

* **State quản lý Global (Zustand / Pinia / Redux):**
  - `cartItems` (array): Lưu thông tin giỏ hàng của user. Nhận lệnh thêm sản phẩm khi click action ở nút mua của `ProductCard`.

## 3. CẤU TRÚC DỮ LIỆU (DATA INTERFACES)

```typescript
// Định nghĩa kiểu dữ liệu thuần của sản phẩm
export interface Product {
  id: string;
  name: string;
  slug: string;
  imageUrl: string; 
  price: number;
  originalPrice?: number;
  discountPercentage?: number;
  isFeatured: boolean;
  updatedAt: string;
}

// Định nghĩa Props cho điểm chạm UI thẻ món ăn [DUMB]
export interface ProductCardProps {
  product: Product;
  onAddToCart: (productId: string) => void;
  onViewDetail: (slug: string) => void;
}

// Định nghĩa Props cho cụm SideBar [DUMB]
export interface FilterSidebarProps {
  isOpen: boolean;
  categories: Array<{ id: string; label: string; docCount: number }>;
  selectedCategories: string[];
  onToggleCategory: (categoryId: string) => void;
  priceRange: { min: number; max: number };
  onChangePriceRange: (range: { min: number; max: number }) => void;
}

// Định nghĩa Props phục vụ thanh điều hướng [DUMB]
export interface CatalogToolbarProps {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  sortBy: string;
  onChangeSort: (sortOption: string) => void;
  totalProducts: number;
}
```
