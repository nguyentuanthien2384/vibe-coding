## 1. PHÂN RÃ COMPONENT (COMPONENT TREE)

- `SearchSuggestContainer` **[SMART]**: Tích hợp vào `Header`, chịu trách nhiệm điều phối logic tìm kiếm. Quản lý trạng thái gọi API (debounce) và hiển thị Dropdown.
  - `SearchInput` **[DUMB]**: Ô nhập liệu với icon tìm kiếm. Nhận props `value`, `onChange`, `onFocus`, `onBlur`.
  - `SearchSuggestDropdown` **[DUMB]**: Khối Dropdown bo góc (`rounded-2xl`), bóng đổ mềm mại, chứa danh sách kết quả.
    - `SearchProductItem` **[DUMB]**: Từng mục sản phẩm trong danh sách.
      - `ProductImage`: Ảnh sản phẩm nằm bên trái.
      - `ProductDetails`: Chứa tên (truncate 1 dòng) và giá tiền nằm bên phải.
    - `SearchSeeAllButton` **[DUMB]**: Nút "Xem tất cả kết quả" ở cuối danh sách (Màu cam thương hiệu: `bg-[#ff8c42]`).
    - `SearchLoadingSkeleton`: Trạng thái giả lập đang tải dữ liệu.
    - `SearchEmptyState`: Hiển thị khi không có kết quả phù hợp.

## 2. QUẢN LÝ TRẠNG THÁI (STATE MANAGEMENT)

* **`query` (Từ khóa tìm kiếm):** Quản lý bằng `useState` cục bộ tại `SearchSuggestContainer`. Cần được `debounce` (khoảng 300ms) trước khi gọi API để tối ưu hiệu năng.
* **`results` (Danh sách gợi ý):** Lưu mảng tối đa 5 sản phẩm nhận được từ API tìm kiếm nhanh.
* **`isDropdownOpen` (Trạng thái hiển thị):** Boolean để kiểm soát việc ẩn/hiện dropdown khi người dùng focus vào input hoặc click ra ngoài (Click Outside).
* **`isLoading` (Trạng thái tải):** Hiển thị skeleton hoặc spinner trong lúc chờ kết quả trả về từ API.

## 3. CẤU TRÚC DỮ LIỆU (DATA INTERFACES)

```typescript
// Dữ liệu tối giản cho một mục tìm kiếm nhanh
export interface SearchSuggestItem {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  slug: string; // Để chuyển hướng sang trang chi tiết
}

// Props cho Component hiển thị danh sách
export interface SearchSuggestDropdownProps {
  items: SearchSuggestItem[];
  isLoading: boolean;
  onItemClick: (slug: string) => void;
  onSeeAll: () => void;
}

// Props cho ô Input
export interface SearchInputProps {
  value: string;
  onChange: (val: string) => void;
  onFocus: () => void;
  placeholder?: string;
}
```

## 4. LUỒNG XỬ LÝ (FLOW)

1. Người dùng gõ vào `SearchInput`.
2. `SearchSuggestContainer` cập nhật `query` và kích hoạt debounce.
3. Sau thời gian debounce, gọi API `GET /api/products/search?q={query}&limit=5`.
4. Khi có dữ liệu, cập nhật `results` và hiển thị `SearchSuggestDropdown`.
5. Người dùng click vào một sản phẩm -> Điều hướng sang `/product/{slug}`.
6. Người dùng click "Xem tất cả" hoặc nhấn Enter -> Điều hướng sang `/search?q={query}`.
7. Click ra ngoài vùng tìm kiếm -> Đóng Dropdown.
