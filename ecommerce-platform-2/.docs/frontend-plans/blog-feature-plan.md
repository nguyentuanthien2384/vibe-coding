# Frontend Plan: Chức năng Blog (Dashboard)

## 1. THÀNH PHẦN GIAO DIỆN (COMPONENT TREE)

### Trang Quản lý Bài viết (Blog Dashboard)
- `BlogDashboard` [SMART]: Quản lý state, gọi API lấy danh sách bài viết, categories, tags.
  - `BlogHeader` [DUMB]: Hiển thị tiêu đề "Quản lý Bài viết" và nút "Viết bài mới".
  - `PostFilters` [DUMB]: Thanh tìm kiếm và bộ lọc.
    - Input tìm kiếm (Debounce 300ms).
    - Select chọn Danh mục.
    - Multi-select chọn Thẻ (Tags).
  - `PostTable` [DUMB]: Hiển thị danh sách bài viết dưới dạng bảng.
    - `PostRow` [DUMB]: Từng dòng bài viết (Tiêu đề, Tác giả, Danh mục, Trạng thái, Ngày tạo, Nút sửa/xóa).
  - `Pagination` [DUMB]: Phân trang.

### Trang Soạn thảo (Post Editor)
- `PostEditorContainer` [SMART]: Quản lý state của bài viết đang tạo/sửa, gọi API Save/Update.
  - `EditorHeader` [DUMB]: Nút quay lại, Nút Lưu (Save), Nút Xuất bản (Publish toggle).
  - `RichTextEditor` [SMART]: Tích hợp TipTap, quản lý state JSON của nội dung.
    - `RichTextToolbar` [DUMB]: Các nút định dạng (Bold, Italic, Heading...).
  - `PostSettingsSidebar` [DUMB]: Cấu hình metadata bài viết.
    - Input `Thumbnail` (Upload/URL).
    - Select `Category`.
    - Multi-select `Tags`.
    - Toggle `isPublished`.

## 2. QUẢN LÝ TRẠNG THÁI (STATE MANAGEMENT)

- **Server State (Tanstack Query):**
  - `usePosts`: Lấy danh sách bài viết (kèm filter).
  - `useCategories`: Lấy danh sách danh mục.
  - `useTags`: Lấy danh sách thẻ.
- **Local UI State (`useState`):**
  - `editorContent`: Lưu dữ liệu JSON của TipTap.
- **URL Query Parameters:**
  - `?page`: Trang hiện tại.
  - `?search`: Từ khóa tìm kiếm.
  - `?category`: ID danh mục lọc.
  - `?tag`: ID thẻ lọc.

## 3. CẤU TRÚC DỮ LIỆU (TYPESCRIPT INTERFACES)

```typescript
export interface Author {
  id: number;
  fullName: string;
  email: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
}

export interface Post {
  id: number;
  title: string;
  slug: string;
  content: any; // JSON state from TipTap
  thumbnail?: string;
  isPublished: boolean;
  publishedAt?: string;
  categoryId?: number;
  authorId: number;
  category?: Category;
  author: Author;
  tags: { tag: Tag }[];
  createdAt: string;
  updatedAt: string;
}

export interface PostFormData {
  title: string;
  content: any;
  thumbnail?: string;
  categoryId?: number;
  tagIds: number[];
  isPublished: boolean;
}
```
