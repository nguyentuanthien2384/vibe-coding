# KẾ HOẠCH KIẾN TRÚC FRONTEND: QUẢN LÝ CHUYÊN MỤC SẢN PHẨM

## 1. PHÂN RÃ COMPONENT (COMPONENT TREE)

- `CategoryPage` [SMART]
  - `DashboardLayout` (Master Layout)
    - `CategoryHeader` [DUMB]
      - `PageTitle` ("Chuyên mục sản phẩm")
      - `Button` ("Thêm chuyên mục") [SMART]
    - `CategoryContentContainer` [DUMB] (White background, rounded-2xl, shadow)
      - `CategoryFilterBar` [SMART]
        - `SearchInput` (Tìm kiếm tên chuyên mục)
        - `StatusDropdown` (Lọc theo trạng thái: Active, Inactive)
      - `CategoryTable` [SMART]
        - `TableHeader` (Ảnh, Tên, Chuyên mục cha, Trạng thái, Thao tác)
        - `TableBody`
          - `CategoryRow` [DUMB]
            - `CategoryIcon` (Hiển thị ảnh icon nhỏ)
            - `CategoryName` (Tên + Badge nếu là chuyên mục con)
            - `ParentCategoryName` (Tên chuyên mục cha hoặc "-" nếu là cha)
            - `StatusBadge` (Active/Inactive với màu tương ứng)
            - `CategoryActions` [SMART]
              - `ButtonIcon` (View - Mở link frontend)
              - `ButtonIcon` (Edit - Mở modal sửa)
              - `ButtonIcon` (Delete - Mở confirm xóa)
      - `Pagination` [SMART]
  - `CategoryFormModal` [SMART] (Add/Edit)
    - `ModalHeader` (Tiêu đề tùy theo Create/Edit)
    - `ModalBody`
      - `InputGroup` (Tên chuyên mục)
      - `SelectGroup` (Chuyên mục cha)
      - `ImageUpload` (Upload/Chọn icon)
      - `StatusToggle` (Active/Inactive)
    - `ModalFooter` (Nút Hủy, Nút Lưu)
  - `DeleteConfirmModal` [SMART]

## 2. QUẢN LÝ TRẠNG THÁI (STATE MANAGEMENT)

- **`categories`** (Danh sách chuyên mục từ server)
  - **Chiến lược:** TanStack Query (`useQuery`).
  - **Lý do:** Tự động caching, refetching và quản lý trạng thái loading/error cực tốt.
  
- **`filters`** (Bộ lọc tìm kiếm và trạng thái)
  - **Chiến lược:** URL Params (Search/Status) kết hợp Local State.
  - **Lý do:** Giúp người dùng có thể chia sẻ link trang đã filter hoặc quay lại trang trước đó mà vẫn giữ nguyên bộ lọc.

- **`isModalOpen`** & **`modalMode`** (Trạng thái mở modal và chế độ create/edit)
  - **Chiến lược:** Local State (`useState`).
  
- **`selectedCategory`** (Chuyên mục đang được chọn để sửa hoặc xóa)
  - **Chiến lược:** Local State.

## 3. CẤU TRÚC DỮ LIỆU (DATA INTERFACES)

```typescript
export interface Category {
  id: string;
  name: string;
  slug: string;
  iconUrl: string;
  parentId: string | null;
  parentName?: string;
  status: 'ACTIVE' | 'INACTIVE';
  description?: string;
  createdAt: string;
}

export interface CategoryFormData {
  name: string;
  parentId: string | null;
  iconUrl: string;
  status: 'ACTIVE' | 'INACTIVE';
  description?: string;
}
```

## 4. CHIẾN LƯỢC UI/UX (Dựa trên Mockup DashStack)

- **Màu sắc & Style:**
  - Kế thừa bảng màu từ `dashboard/00-master-layout.md`.
  - Background Container: Trắng, `rounded-2xl`, Border `#F1F4F9`.
  - Icon Table: Bo góc `rounded-lg`, kích thước 40x40px.
- **Trải nghiệm người dùng:**
  - **Tốc độ:** Sử dụng `Skeleton Loader` khi đang tải dữ liệu để tạo cảm giác mượt mà.
  - **View Action:** Nút "Xem" sẽ mở tab mới đến URL: `http://localhost:3001/category/[slug]`.
  - **Feedback:** Hiển thị `Toast notification` ngay lập tức sau khi Thêm/Sửa/Xóa thành công.
  - **Confirm:** Xóa luôn yêu cầu xác nhận để tránh nhầm lẫn.

## 5. API ENDPOINTS (Dự kiến)

- `GET /api/categories`: Lấy danh sách (hỗ trợ search, filter, pagination).
- `POST /api/categories`: Tạo mới.
- `PATCH /api/categories/:id`: Cập nhật thông tin.
- `DELETE /api/categories/:id`: Xóa chuyên mục.
