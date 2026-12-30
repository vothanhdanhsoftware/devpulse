# DevPulse – System Architecture

## 1. Kiến trúc tổng thể

DevPulse được thiết kế theo mô hình **Modular Monolith + Separate Worker Processes** trong một **Nx + pnpm Monorepo**:

- `apps/api`: NestJS REST API (Auth, Workspace, Project, Monitor CRUD, Incident, Alert, Telemetry Collector, Dashboard API) và **Prisma ORM** (`apps/api/prisma`).
- `apps/monitor-worker`: Tiến trình NestJS Worker chuyên đọc BullMQ queue và thực hiện HTTP probes kiểm tra uptime.
- `apps/telemetry-worker`: Tiến trình NestJS Worker chuyên xử lý bất đồng bộ dữ liệu telemetry từ SDK (metrics, errors, traces).
- `apps/web`: React + Vite + TypeScript + Ant Design + Lucide Dashboard.
- `shared/`: Các thư viện TypeScript dùng chung cho cả Backend và Frontend:
  - `shared/shared-types` (`@devpulse/shared-types`)
  - `shared/shared-constants` (`@devpulse/shared-constants`)
  - `shared/shared-utils` (`@devpulse/shared-utils`)
  - `shared/shared-validation` (`@devpulse/shared-validation`)
- `packages/`: Các SDK xuất bản ra ngoài (`nestjs-sdk`, `node-sdk` — triển khai từ Tháng 4).
- `infrastructure/`: Toàn bộ cấu hình Docker Compose (PostgreSQL 16, Redis 7), Dockerfile và Nginx.

## 2. Hai luồng dữ liệu độc lập

### Luồng A – Uptime Monitoring (Active Probing)

```text
User tạo Monitor (API)
  -> Scheduler (enqueue định kỳ)
  -> BullMQ Queue (Redis)
  -> apps/monitor-worker (HTTP Probe với timeout)
  -> Lưu MonitorCheck (PostgreSQL)
  -> Incident Evaluator (kiểm tra ngưỡng lỗi liên tiếp)
  -> Mở/Đóng Incident -> Notification Queue -> Telegram / Email
```

### Luồng B – SDK Telemetry (Passive Ingestion – Tháng 4+)

```text
Customer NestJS App (@devpulse/nestjs-sdk)
  -> Telemetry Collector API (apps/api)
  -> Validate API Key (SHA-256 hash + chưa revoke)
  -> Validate Project & Environment + Rate Limit
  -> BullMQ Queue (Redis)
  -> apps/telemetry-worker
  -> Lưu ApiMetric / ErrorGroup / ErrorEvent / Trace (PostgreSQL)
  -> Dashboard
```

## 3. Chiến lược Database & Prisma ORM

- **Vị trí ORM:** Đặt tại `apps/api/prisma/schema.prisma`.
- **Database Engine:** PostgreSQL 16.
- **Phân tầng Multi-tenancy:**
  `User` <-> `WorkspaceMember` <-> `Workspace` -> `Project` -> `Environment` -> (`ApiKey`, `Monitor`, `Telemetry`, ...)
- **Giai đoạn triển khai Schema:**
  - **Phase 1 (Tháng 1 – Đã khởi tạo):** `users`, `workspaces`, `workspace_members`, `projects`, `environments`, `api_keys`.
  - **Phase 2–3 (Tháng 2–3):** `monitors`, `monitor_checks`, `incidents`, `incident_events`, `alert_rules`, `notification_channels`, `alert_deliveries`.
  - **Phase 4–6 (Tháng 4–6):** `telemetry_events`, `api_metrics`, `error_groups`, `error_events`, `traces`, `cron_jobs`, `cron_executions`, `queue_metrics`, `plans`, `subscriptions`, `usage_records`.

## 4. Hạ tầng Local Development (Hybrid Docker Compose)

- **Chạy trong Docker (`infrastructure/docker/docker-compose.yml`):**
  - `postgres` (`postgres:16-alpine`, port `5432`)
  - `redis` (`redis:7-alpine`, port `6379`, cấu hình `--maxmemory-policy noeviction` bắt buộc cho BullMQ)
- **Chạy trực tiếp trên máy host bằng `pnpm` / `nx`:**
  - `apps/api` (port `3001`, prefix `/api`)
  - `apps/web` (port `5173`, proxy `/api` sang `http://localhost:3001`)
  - `apps/monitor-worker` & `apps/telemetry-worker`
