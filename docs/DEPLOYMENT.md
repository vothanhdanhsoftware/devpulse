# Hướng dẫn Deploy DevPulse lên VPS (Production)

Tài liệu hướng dẫn triển khai trọn bộ DevPulse (`postgres`, `redis`, `api`, `monitor-worker`, `telemetry-worker`, `web`) lên VPS bằng Docker Compose trên **1 subdomain duy nhất** (ví dụ `https://devpulse.dienlanhduynhat.io.vn`), chạy song song an toàn với các dự án khác trên cùng VPS.

---

## 1. Cấu hình DNS

Tạo 1 bản ghi **A record** trỏ subdomain về IP VPS của bạn:

| Type | Name       | Value              |
| ---- | ---------- | ------------------ |
| `A`  | `devpulse` | `<IP_VPS_CUA_BAN>` |

---

## 2. Chuẩn bị mã nguồn & file `.env` trên VPS

```bash
git clone <repo-url> /opt/devpulse
cd /opt/devpulse
cp .env.example .env
```

Chỉnh sửa file `.env` với giá trị Production (tạo secret ngẫu nhiên bằng `openssl rand -hex 32`):

```env
POSTGRES_USER=devpulse
POSTGRES_PASSWORD=<mat_khau_manh>
POSTGRES_DB=devpulse

JWT_ACCESS_SECRET=<openssl_rand_hex_32>
JWT_REFRESH_SECRET=<openssl_rand_hex_32>
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

CORS_ORIGIN=https://devpulse.dienlanhduynhat.io.vn
WEB_APP_URL=https://devpulse.dienlanhduynhat.io.vn
WEB_PORT=8080

RESEND_API_KEY=<re_xxxxxxxxx>
MAIL_FROM=DevPulse Alerts <onboarding@resend.dev>
```

> Lưu ý: `WEB_PORT=8080` chỉ bind vào `127.0.0.1:8080` trên VPS nên không xung đột cổng 80/443 của các dự án khác.

---

## 3. Build & khởi chạy Docker Compose Production

```bash
docker compose -f infrastructure/docker/docker-compose.prod.yml --env-file .env up -d --build
```

Sau khi container `postgres` và `api` đã `healthy`, đồng bộ schema Prisma vào database:

```bash
docker compose -f infrastructure/docker/docker-compose.prod.yml --env-file .env run --rm --no-deps \
  api sh -c "npx --yes prisma@6.2.1 db push --schema=apps/api/prisma/schema.prisma"
```

Kiểm tra trạng thái các container:

```bash
docker compose -f infrastructure/docker/docker-compose.prod.yml ps
curl -s http://127.0.0.1:8080/api/health
```

---

## 4. Cấu hình Nginx Reverse Proxy + SSL (Host VPS)

Tạo file `/etc/nginx/sites-available/devpulse.dienlanhduynhat.io.vn`:

```nginx
server {
    listen 80;
    server_name devpulse.dienlanhduynhat.io.vn;

    client_max_body_size 5m;

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Kích hoạt site và cấp SSL miễn phí với Certbot:

```bash
sudo ln -s /etc/nginx/sites-available/devpulse.dienlanhduynhat.io.vn /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d devpulse.dienlanhduynhat.io.vn
```

---

## 5. Cập nhật phiên bản mới

```bash
cd /opt/devpulse
git pull origin main
docker compose -f infrastructure/docker/docker-compose.prod.yml --env-file .env up -d --build
```
