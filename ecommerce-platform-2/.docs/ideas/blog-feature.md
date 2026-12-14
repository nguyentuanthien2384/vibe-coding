# Đặc tả Yêu cầu Kỹ thuật: Chức năng Blog (Tùy chỉnh từ Phương án 2)

## 1. Tổng quan Nghiệp vụ
Xây dựng hệ thống Blog đạt chuẩn tối ưu hiệu năng với Caching, tích hợp phân loại nội dung (Category, Tag). Nội dung bài viết được lưu trữ dưới dạng JSON nguyên bản từ Editor thay vì HTML thuần, nhằm đảm bảo tính bảo mật, dễ dàng xử lý (parse) và linh hoạt khi render ở các nền tảng khác nhau.

## 2. Thiết kế Dữ liệu (Database Architecture)
Thêm các bảng mới vào Prisma Schema:
- **`Post`**: Lưu thông tin bài viết.
  - Fields: `id`, `title`, `slug`, `content` (kiểu JSON để lưu trạng thái của Editor), `thumbnail`, `isPublished`, `publishedAt`, `categoryId`, `authorId`, timestamps, deletedAt (Soft Delete).
- **`Category`**: Danh mục bài viết (có thể hỗ trợ cấu trúc cây nếu cần).
- **`Tag`**: Thẻ phân loại nội dung.
- **`PostTag`**: Bảng liên kết n-n giữa `Post` và `Tag`.

## 3. Kiến trúc Backend (NestJS + Redis)
- **APIs**:
  - Admin APIs: CRUD cho Post, Category, Tag (yêu cầu quyền Admin/Staff).
  - Public APIs: Lấy danh sách bài viết (có phân trang, filter theo category/tag/từ khóa) và chi tiết bài viết (theo slug).
- **Caching (Redis)**:
  - Cache các Public API: Danh sách bài viết và chi tiết bài viết nhằm giảm tải cho Database.
  - **Cache Invalidation**: Viết cơ chế tự động xóa Cache khi Admin tạo mới, cập nhật, hoặc xóa (soft-delete) bài viết, danh mục, thẻ. (Xóa theo prefix cache key, ví dụ: `blog:list:*`, `blog:detail:{slug}`).
- **Xử lý Nội dung**: Trường `content` lưu nguyên vẹn định dạng JSON từ client đẩy lên, không xử lý HTML injection ở Backend vì JSON sẽ được parse thành phần tử UI an toàn trên Frontend.

## 4. Cấu trúc Frontend & Dash (Next.js)
- **Dash (Admin)**:
  - Tích hợp Rich Text Editor hiện có (TipTap) nhưng cấu hình xuất ra định dạng JSON (`editor.getJSON()`) thay vì HTML.
  - Xây dựng giao diện quản lý CRUD cho các Entity của Blog.
- **Frontend (Web người dùng)**:
  - Sử dụng **Server-Side Rendering (SSR)** hoặc **Server Components** của Next.js cho trang chi tiết bài viết (`/[slug]`) để đảm bảo tối ưu SEO (sinh Meta title, description, Open Graph dựa trên dữ liệu bài).
  - **JSON Parser**: Viết một component `RichTextRenderer` để loop qua cấu trúc JSON của bài viết và render ra các thẻ HTML tương ứng (ví dụ: `<h1>`, `<p>`, `<img>`...) hoặc các Custom React Components (nâng cao UI/UX).

## 5. Đánh giá Tác động & Rủi ro
- Việc lưu JSON đòi hỏi Frontend phải mapping chính xác các Node/Marks của Editor để hiển thị đúng. Bù lại, code cực kì an toàn trước các cuộc tấn công XSS.
- Backend cần quản lý khóa Redis (Cache Keys) cẩn thận để tránh rác trong RAM.
