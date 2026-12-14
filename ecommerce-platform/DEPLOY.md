# Hướng Dẫn Deploy Production Lên VPS Với Tên Miền Riêng

Hệ thống được cấu hình chạy bằng **Docker Compose** kết hợp **Caddy** (tự động cấp & gia hạn chứng chỉ SSL Let's Encrypt), tách 3 subdomain độc lập:

- **Storefront (Khách hàng):** `https://<domain>` (và `www.<domain>` tự redirect về `<domain>`)
- **Admin Dashboard:** `https://admin.<domain>`
- **Backend API:** `https://api.<domain>`
- **Database & Cache:** `MySQL 8.0` & `Redis 7` chạy nội bộ trong mạng Docker (`techbite_net`), không mở port ra Internet.

---

## 1. Yêu cầu VPS & Cấu hình DNS

### Cấu hình DNS (Tại nhà cung cấp tên miền)
Tạo các bản ghi **A Record** trỏ về địa chỉ IP Public của VPS:

| Type | Name / Host | Value |
| :--- | :--- | :--- |
| `A` | `@` | `<IP_VPS>` |
| `A` | `www` | `<IP_VPS>` |
| `A` | `admin` | `<IP_VPS>` |
| `A` | `api` | `<IP_VPS>` |

### Yêu cầu VPS
- Ubuntu 22.04 / 24.04 LTS (tối thiểu 2 vCPU, 2–4 GB RAM).
- Đã cài **Docker Engine** và **Docker Compose v2** (`docker compose version`).
- Mở Firewall cho HTTP/HTTPS:
  ```bash
  sudo ufw allow 80/tcp
  sudo ufw allow 443/tcp
  sudo ufw allow 443/udp
  ```

---

## 2. Cấu hình Biến Môi Trường Production

Tại thư mục gốc dự án trên VPS (`ecommerce-platform/`):

```bash
cp .env.production.example .env.production
```

Chỉnh sửa `.env.production`:
1. Điền `DOMAIN` (ví dụ `shopcuaban.com`, **không** kèm `https://`) và `ACME_EMAIL`.
2. Đặt mật khẩu mạnh (khuyến nghị chỉ gồm chữ cái + số) cho `MYSQL_ROOT_PASSWORD`, `MYSQL_PASSWORD`, `REDIS_PASSWORD`.
3. Tạo JWT secrets ngẫu nhiên:
   ```bash
   openssl rand -hex 32
   ```
   Dán vào `JWT_SECRET` và `JWT_REFRESH_SECRET` (hai chuỗi khác nhau).

---

## 3. Build & Khởi Chạy Production

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build
```

Kiểm tra trạng thái các container (đảm bảo tất cả đều `healthy` / `running`):

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml ps
```

Xem log nếu cần kiểm tra SSL hoặc startup:

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml logs -f caddy backend
```

> Lưu ý: Khi khởi động, `backend` tự chạy `npx prisma db push` để đồng bộ schema vào MySQL.

---

## 4. Khởi Tạo Dữ Liệu Ban Đầu & Tài Khoản Admin

Sau khi `backend` đạt trạng thái `healthy`:

```bash
# (Tùy chọn) Nạp dữ liệu mẫu danh mục, sản phẩm, banner, cấu hình mặc định
docker compose --env-file .env.production -f docker-compose.prod.yml exec backend npm run db:seed

# Tạo tài khoản Quản trị viên tối cao (Admin)
docker compose --env-file .env.production -f docker-compose.prod.yml exec backend npm run db:create-admin
```

Sau bước này, truy cập:
- Storefront: `https://<domain>`
- Admin Dashboard: `https://admin.<domain>`
- API Health Check: `https://api.<domain>/api/v1/health`

---

## 5. Cập Nhật Code & Vận Hành Hàng Ngày

### Cập nhật phiên bản mới
```bash
git pull
docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build
```

### Backup MySQL & Ảnh Upload (`/app/uploads`)
```bash
# Backup database MySQL
docker compose --env-file .env.production -f docker-compose.prod.yml exec -T mysql \
  sh -c 'exec mysqldump -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE"' \
  > backup_$(date +%F).sql

# Backup thư mục ảnh uploads
docker run --rm -v $(basename $(pwd))_backend_uploads:/data -v $(pwd):/backup alpine \
  tar czf /backup/uploads_$(date +%F).tar.gz -C /data .
```

### Restore MySQL
```bash
docker compose --env-file .env.production -f docker-compose.prod.yml exec -T mysql \
  sh -c 'exec mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE"' \
  < backup_YYYY-MM-DD.sql
```
