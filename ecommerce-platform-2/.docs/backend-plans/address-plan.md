# BACKEND PLAN: ADDRESS MANAGEMENT

## 1. MÔ TẢ NGHIỆP VỤ
Hệ thống cho phép người dùng quản lý nhiều địa chỉ nhận hàng để thuận tiện khi thanh toán. Mỗi người dùng có thể có một địa chỉ mặc định.

## 2. GIAO KÈO API (CONTRACT)

### 2.1. Lấy danh sách địa chỉ
- **Endpoint**: `GET /api/v1/addresses`
- **Xác thực**: Access Token
- **Response**:
```json
{
  "status": "success",
  "data": [
    {
      "id": 1,
      "fullName": "Nguyen Van A",
      "phone": "0987654321",
      "province": "Hà Nội",
      "district": "Cầu Giấy",
      "ward": "Dịch Vọng",
      "addressDetail": "Số 1 Duy Tân",
      "isDefault": true
    }
  ]
}
```

### 2.2. Thêm địa chỉ mới
- **Endpoint**: `POST /api/v1/addresses`
- **Payload**:
```json
{
  "fullName": "string",
  "phone": "string",
  "province": "string",
  "district": "string",
  "ward": "string",
  "addressDetail": "string",
  "isDefault": "boolean (optional)"
}
```

### 2.3. Cập nhật địa chỉ
- **Endpoint**: `PATCH /api/v1/addresses/:id`
- **Payload**: Tương tự Create (Partial)

### 2.4. Xóa địa chỉ
- **Endpoint**: `DELETE /api/v1/addresses/:id`

### 2.5. Đặt địa chỉ mặc định
- **Endpoint**: `PATCH /api/v1/addresses/:id/default`

## 3. THIẾT KẾ CƠ SỞ DỮ LIỆU
Đã cập nhật `schema.prisma` với model `Address`.

## 4. LOGIC XỬ LÝ (SERVICES)
- Khi `isDefault` được set là `true` (lúc tạo hoặc update), service phải tự động set `isDefault = false` cho tất cả các địa chỉ khác của cùng `userId`.
- Chỉ cho phép người dùng thao tác trên địa chỉ của chính họ.
