# KẾ HOẠCH KIẾN TRÚC FRONTEND: QUẢN LÝ SẢN PHẨM

## 1. PHÂN RÃ COMPONENT (COMPONENT TREE)

### 1.1. Trang Danh sách Sản phẩm (`/products`)
- `ProductListPage` [SMART]
  - `DashboardLayout` (Master Layout)
    - `ProductHeader` [DUMB]
      - `PageTitle` ("Quản lý sản phẩm")
      - `Button` ("Thêm sản phẩm mới") -> Điều hướng sang `/products/new`
    - `ProductContentContainer` [DUMB]
      - `ProductFilterBar` [SMART]
        - `SearchInput` (Tìm kiếm theo tên sản phẩm)
        - `CategorySelect` (Lọc theo chuyên mục)
        - `StatusSelect` (Lọc theo trạng thái: Đang bán, Ngừng bán)
      - `ProductTable` [SMART]
        - `TableHeader` (Ảnh, Tên sản phẩm, Chuyên mục, Giá, Kho, Trạng thái, Thao tác)
        - `TableBody`
          - `ProductRow` [DUMB]
            - `ProductImage` (Bo góc, hover zoom)
            - `ProductInfo` (Tên + Slug mờ bên dưới)
            - `CategoryBadge` (Bấm vào để lọc nhanh theo category)
            - `PriceDisplay` (Hiển thị giá gốc & giá sale nếu có)
            - `StockDisplay` (Hiển thị số lượng, cảnh báo đỏ nếu < 10)
            - `StatusBadge` (Active/Inactive)
            - `ProductActions` [SMART]
              - `ButtonIcon` (Edit -> `/products/[id]/edit`)
              - `ButtonIcon` (Delete -> Mở confirm)
      - `Pagination` [SMART]

### 1.2. Trang Thêm/Sửa Sản phẩm (`/products/new` & `/products/[id]/edit`)
- `ProductFormPage` [SMART]
  - `DashboardLayout`
    - `FormHeader` (Tiêu đề: "Thêm sản phẩm" hoặc "Chỉnh sửa: [Tên]")
    - `ProductForm` [SMART] (Sử dụng `react-hook-form` + `zod`)
      - **Section: Thông tin cơ bản**
        - `Input` (Tên sản phẩm)
        - `Input` (Slug - Tự động tạo từ tên, có thể sửa)
        - `Select` (Chuyên mục - Load từ API tree)
      - **Section: Giá & Kho**
        - `Input` (Giá gốc)
        - `Input` (Giá khuyến mãi)
        - `Input` (Số lượng tồn kho)
      - **Section: Hình ảnh**
        - `SingleImageUpload` (Ảnh đại diện chính)
        - `MultiImageUpload` (Bộ sưu tập ảnh - Gallery)
      - **Section: Mô tả (Editor JSON)**
        - `JSONEditor` (Mô tả ngắn - EditorJS hoặc TipTap cấu hình JSON output)
        - `JSONEditor` (Mô tả chi tiết - EditorJS hoặc TipTap cấu hình JSON output)
      - **Section: Thiết lập khác**
        - `Switch` (Sản phẩm nổi bật - isFeatured)
        - `Switch` (Trạng thái kích hoạt - isActive)
      - **FormActions**
        - `Button` (Hủy - Quay lại danh sách)
        - `Button` (Lưu sản phẩm - Submit form)

## 2. QUẢN LÝ TRẠNG THÁI (STATE MANAGEMENT)

- **`products`** (Danh sách sản phẩm): TanStack Query (`useQuery`).
- **`categories`** (Dữ liệu cây chuyên mục cho Select): TanStack Query (Prefetch trên Server).
- **`filters`** (Search, CategoryId, Status): Sync với URL Search Params.
- **`formState`**: Quản lý bởi `react-hook-form`.

## 3. CẤU TRÚC DỮ LIỆU (DATA INTERFACES)

```typescript
export interface Product {
  id: number;
  name: string;
  slug: string;
  price: number;
  salePrice?: number | null;
  stock: number;
  imageUrl: string;
  galleryUrls: string[]; // Array of strings (parsed from JSON in DB)
  shortDescription: string; // JSON string from Editor
  longDescription: string; // JSON string from Editor
  categoryId: number;
  categoryName?: string;
  isFeatured: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface ProductFormData {
  name: string;
  slug: string;
  price: number;
  salePrice?: number;
  stock: number;
  imageUrl: string;
  galleryUrls: string[];
  shortDescription: any; // JSON Object from Editor
  longDescription: any;  // JSON Object from Editor
  categoryId: number;
  isFeatured: boolean;
  isActive: boolean;
}
```

## 4. CHIẾN LƯỢC UI/UX (Premium Standards)

- **Editor Strategy:** Sử dụng thư viện Editor (ví dụ `Editor.js` hoặc `TipTap`) cấu hình chỉ xuất dữ liệu dạng JSON. Tuyệt đối không lưu HTML/Markdown vào DB để đảm bảo tính nhất quán khi render ở Mobile App/Frontend.
- **Slug Generator:** Tự động tạo slug khi user nhập tên (debounce 300ms). Cho phép user ghi đè thủ công.
- **Image Handling:** Hỗ trợ Drag & Drop, preview ảnh ngay lập tức.
- **Feedback:**
  - Loading: Sử dụng Skeleton cho Table và Form.
  - Success/Error: `sonner` hoặc `react-hot-toast`.
  - Dirty Check: Cảnh báo "Bạn có thay đổi chưa lưu" khi user định thoát trang form mà chưa bấm Lưu.

## 5. API ENDPOINTS (Dự kiến)

- `GET /api/products`: Lấy danh sách (Query: page, limit, search, categoryId, isActive).
- `GET /api/products/:id`: Lấy chi tiết để sửa.
- `POST /api/products`: Tạo mới.
- `PATCH /api/products/:id`: Cập nhật.
- `DELETE /api/products/:id`: Xóa (Soft delete).
- `GET /api/categories/tree`: Lấy danh sách chuyên mục dạng cây cho dropdown chọn.
