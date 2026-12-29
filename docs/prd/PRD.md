# DevPulse – Product Requirement Document (PRD)

## 1. Tổng quan sản phẩm

**DevPulse** là nền tảng Cloud SaaS giám sát ứng dụng (**Developer Monitoring & Production Observability**) dành cho Developer, Freelancer và các team phát triển phần mềm nhỏ.

- **Mô hình:** Multi-tenant Cloud SaaS
- **Nhiệm vụ cốt lõi giai đoạn MVP:** `Monitor → Detect → Alert`
- **Mục tiêu tích hợp:** Giám sát được các dự án NestJS/Node.js thật (Smart HACCP, Boarding House, Nail Booking, …) xuyên suốt 3 môi trường `Development`, `Staging`, `Production`.

## 2. Nhóm tính năng chính (Roadmap 6 tháng)

| Giai đoạn                               | Thời gian | Phạm vi                                                                                           |
| --------------------------------------- | --------- | ------------------------------------------------------------------------------------------------- |
| **Phase 1: Foundation**                 | Tháng 1   | Auth (JWT), Workspace, Members & RBAC, Project, Environment, API Key Management                   |
| **Phase 2: Uptime Monitoring**          | Tháng 2   | Monitor CRUD, Scheduler + BullMQ Worker, HTTP Health Checks, History & Incident Detection         |
| **Phase 3: Dashboard & Alerting (MVP)** | Tháng 3   | Dashboard Metrics, Incident Management, Alert Rules, Telegram/Email Notifications, MVP Deploy     |
| **Phase 4: NestJS/Node SDK**            | Tháng 4   | `@devpulse/node-sdk`, `@devpulse/nestjs-sdk`, HTTP Metrics, Error Tracking, Environment isolation |
| **Phase 5: Advanced Monitoring**        | Tháng 5   | Cron Monitoring, BullMQ Queue Monitoring, DB/Redis Health, OpenTelemetry Tracing                  |
| **Phase 6: Production & SaaS**          | Tháng 6   | Rate limiting, Usage Quotas, Retention Policy, Billing Plans, Self-monitoring, Public Docs        |

## 3. Yêu cầu chi tiết cho MVP (Mục tiêu Tháng 3)

### 3.1. Authentication & Multi-tenancy

- Đăng ký / Đăng nhập bằng Email & Password (JWT Access + Refresh Token).
- Tạo và chuyển đổi giữa nhiều `Workspace`.
- Quản lý thành viên trong Workspace với phân quyền (`OWNER`, `ADMIN`, `MEMBER`, `VIEWER`).
- Mỗi Workspace chứa nhiều `Project`; mỗi Project có mặc định 3 `Environment`: `DEVELOPMENT`, `STAGING`, `PRODUCTION`.
- Tạo, hiển thị 1 lần (masked prefix + hash trong DB) và thu hồi (`revoke`) `API Key` gắn riêng cho từng `(Project, Environment)`.

### 3.2. Uptime Monitoring

- Tạo Monitor theo URL, HTTP Method (`GET`, `POST`, `HEAD`, …), custom headers, interval (ví dụ 30s / 60s / 5m), timeout (mặc định 5s), expected status code.
- Scheduler đẩy job định kỳ vào BullMQ queue; `monitor-worker` thực thi HTTP probe và lưu kết quả (`statusCode`, `responseTimeMs`, `isUp`, `errorMessage`).
- Phát hiện downtime khi số lần thất bại liên tiếp vượt ngưỡng (`failureThreshold`), tự động mở `Incident` và đóng `Incident` khi dịch vụ phục hồi.

### 3.3. Dashboard & Alerting

- Tổng quan: Tổng số Monitor, tỷ lệ Uptime (%), Response time trung bình/p95, số Monitor UP/DOWN, danh sách Incident gần nhất.
- Cấu hình `NotificationChannel` (Telegram Bot, Email) và `AlertRule`.
- Gửi cảnh báo khi Incident được mở (DOWN) và khi được giải quyết (RECOVERED).

## 4. Yêu cầu phi chức năng

- **Cô lập dữ liệu (Tenant Isolation):** Mọi truy vấn dữ liệu nghiệp vụ phải kiểm tra quyền sở hữu theo `workspaceId`.
- **Fail-open cho SDK:** Khi DevPulse Collector gặp sự cố, ứng dụng khách hàng không bị chậm hoặc crash (có timeout, bounded buffer).
- **Bảo mật API Key:** Không lưu plaintext API Key trong database; chỉ lưu prefix nhận diện + SHA-256 hash.
- **Retention & Performance:** Dữ liệu log/check sinh ra liên tục phải có index phù hợp và kế hoạch tổng hợp/xóa định kỳ.

## 5. Phạm vi KHÔNG làm trong MVP

- AI tự phân tích nguyên nhân gốc rễ (Root Cause Analysis).
- Tự động restart server hoặc rollback deployment.
- Kubernetes monitoring, Mobile app, Self-hosted edition.
