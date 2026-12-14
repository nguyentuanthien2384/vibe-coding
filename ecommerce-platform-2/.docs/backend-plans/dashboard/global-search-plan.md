# Backend Plan: Global Search (Admin Dashboard)

## 1. Tổng quan (Overview)
Tính năng tìm kiếm toàn cục (Global Search) trên Admin Dashboard cho phép Staff/Admin tìm kiếm dữ liệu xuyên suốt các module chính (Đơn hàng, Sản phẩm, Người dùng) từ một thanh tìm kiếm duy nhất.

Mục tiêu thiết kế:
- **Hiệu suất cao:** Sử dụng `Promise.all` để chạy song song (concurrent queries) các tác vụ truy vấn vào database, giảm tối đa độ trễ.
- **Dữ liệu tinh gọn:** Giới hạn số lượng kết quả trả về (`limit = 5` cho mỗi nhóm) để payload nhẹ nhất và UI không bị quá dài.
- **Bảo mật:** Chỉ cho phép Admin và Staff đã đăng nhập sử dụng API này.

---

## 2. Kiến trúc Module (Module Architecture)
Hệ thống sẽ được bổ sung một module mới là `search` trong thư mục `apps/backend/src/search`.

### Cấu trúc thư mục:
```text
apps/backend/src/search/
├── dto/
│   └── search-query.dto.ts
├── search.controller.ts
├── search.service.ts
└── search.module.ts
```

---

## 3. API Contract
- **Endpoint:** `GET /api/v1/search`
- **Method:** `GET`
- **Auth:** Bắt buộc (Bearer Token)
- **Roles:** `ADMIN`, `STAFF`
- **Query Parameters:**
  - `q` (string, required): Từ khóa tìm kiếm.
  - `limit` (number, optional, default: 5): Số lượng kết quả tối đa mỗi bảng.

### Response format (200 OK)
```json
{
  "success": true,
  "data": {
    "orders": [
      {
        "id": 101,
        "orderCode": "ORD-123",
        "fullName": "Nguyễn Văn A",
        "phone": "0901234567",
        "totalAmount": 1500000,
        "orderStatus": "PENDING"
      }
    ],
    "products": [
      {
        "id": 201,
        "name": "Sản phẩm A",
        "price": 250000,
        "imageUrl": "https://..."
      }
    ],
    "users": [
      {
        "id": 301,
        "fullName": "Khách B",
        "email": "khachhang@gmail.com",
        "phone": "0911223344",
        "role": "CUSTOMER"
      }
    ]
  }
}
```

---

## 4. Chi tiết logic (Service Details)

### `SearchService.ts`
Sử dụng `PrismaService` để truy vấn song song:

1. **Tìm kiếm Đơn hàng (Orders):**
   - Điều kiện (`WHERE OR`): `orderCode`, `fullName`, `email`, `phone` chứa từ khoá `q`.
   - Lấy các trường (`SELECT`): `id`, `orderCode`, `fullName`, `phone`, `totalAmount`, `orderStatus`.

2. **Tìm kiếm Sản phẩm (Products):**
   - Điều kiện (`WHERE OR`): `name`, `slug` chứa từ khoá `q`.
   - Lấy các trường (`SELECT`): `id`, `name`, `price`, `imageUrl`.

3. **Tìm kiếm Người dùng (Users):**
   - Điều kiện (`WHERE OR`): `fullName`, `email`, `phone` chứa từ khoá `q`.
   - Lấy các trường (`SELECT`): `id`, `fullName`, `email`, `phone`, `role`.

**Pseudocode:**
```typescript
async searchAll(query: string, limit: number = 5) {
  const [orders, products, users] = await Promise.all([
    this.prisma.order.findMany({
      where: {
         OR: [
           { orderCode: { contains: query } },
           { fullName: { contains: query } },
           { phone: { contains: query } },
           { email: { contains: query } }
         ]
      },
      select: { id: true, orderCode: true, fullName: true, phone: true, totalAmount: true, orderStatus: true },
      take: limit
    }),
    this.prisma.product.findMany({
      where: {
         OR: [
           { name: { contains: query } },
           { slug: { contains: query } }
         ]
      },
      select: { id: true, name: true, price: true, imageUrl: true },
      take: limit
    }),
    this.prisma.user.findMany({
      where: {
         OR: [
           { fullName: { contains: query } },
           { email: { contains: query } },
           { phone: { contains: query } }
         ]
      },
      select: { id: true, fullName: true, email: true, phone: true, role: true },
      take: limit
    })
  ]);

  return { orders, products, users };
}
```

---

## 5. Kế hoạch Code
1. Tạo file `dto/search-query.dto.ts` với `class-validator`.
2. Tạo `SearchService` xử lý logic `Promise.all` với Prisma.
3. Tạo `SearchController` gắn Guards bảo vệ route (`JwtAuthGuard`, `RolesGuard`).
4. Import `SearchModule` vào `AppModule`.
5. Đảm bảo Backend Server không bị lỗi và test thử API qua Postman/cURL trước khi tích hợp vào giao diện.
