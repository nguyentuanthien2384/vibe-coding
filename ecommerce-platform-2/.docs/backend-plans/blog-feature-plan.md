# Backend Plan: Chức năng Blog (Dashboard)

## 1. THIẾT KẾ DỮ LIỆU (DATABASE SCHEMA)
Sử dụng các bảng đã có sẵn trong Prisma Schema:

### Bảng `Post`
- `id` (Int, PK)
- `title` (String)
- `slug` (String, Unique)
- `content` (Json) - Lưu JSON từ Editor
- `thumbnail` (String?)
- `isPublished` (Boolean)
- `publishedAt` (DateTime?)
- `categoryId` (Int?, FK)
- `authorId` (Int, FK)
- `deletedAt` (DateTime?) - Soft Delete

### Bảng `Category`
- `id` (Int, PK)
- `name` (String)
- `slug` (String, Unique)

### Bảng `Tag`
- `id` (Int, PK)
- `name` (String)
- `slug` (String, Unique)

### Bảng `PostTag`
- `postId` (Int, FK)
- `tagId` (Int, FK)
- PK(`postId`, `tagId`)

## 2. GIAO KÈO API (API CONTRACT)

### Admin APIs (Quyền ADMIN/STAFF)

#### 1. Lấy danh sách bài viết (Admin)
- **Method:** `GET`
- **Route:** `/api/admin/posts`
- **Query Params:** `page`, `limit`, `search`, `categoryId`, `tagId`
- **Response (200):**
```json
{
  "data": [
    {
      "id": 1,
      "title": "Tiêu đề",
      "slug": "tieu-de",
      "isPublished": true,
      "createdAt": "2026-04-27T10:00:00Z",
      "author": { "fullName": "Admin" },
      "category": { "name": "Tech" }
    }
  ],
  "meta": {
    "total": 100,
    "page": 1,
    "lastPage": 10
  }
}
```

#### 2. Tạo bài viết mới
- **Method:** `POST`
- **Route:** `/api/admin/posts`
- **Request Body:**
```json
{
  "title": "Tiêu đề mới",
  "content": { "type": "doc", "content": [...] },
  "thumbnail": "https://...",
  "categoryId": 1,
  "tagIds": [1, 2],
  "isPublished": false
}
```
- **Response (201):** Tạo thành công đối tượng `Post`.

#### 3. Cập nhật bài viết
- **Method:** `PUT`
- **Route:** `/api/admin/posts/:id`
- **Request Body:** Tương tự POST.

#### 4. Xóa bài viết (Soft Delete)
- **Method:** `DELETE`
- **Route:** `/api/admin/posts/:id`

### Public APIs (Không cần Auth)

#### 1. Lấy danh sách bài viết (Public)
- **Method:** `GET`
- **Route:** `/api/posts`
- **Cache Key:** `blog:list:page={page}:cat={categoryId}:tag={tagId}`

#### 2. Lấy chi tiết bài viết
- **Method:** `GET`
- **Route:** `/api/posts/:slug`
- **Cache Key:** `blog:detail:{slug}`

## 3. XỬ LÝ CACHING (REDIS)
- **Thời gian sống (TTL):** 1 giờ (`3600` giây).
- **Cơ chế Invalidation:**
  - Khi Admin gọi API `POST`, `PUT`, `DELETE`:
    - Xóa toàn bộ cache danh sách: `redis.del("blog:list:*")`.
    - Xóa cache chi tiết của bài viết đó: `redis.del("blog:detail:{slug}")`.
