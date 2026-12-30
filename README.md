# DevPulse – Developer Monitoring Platform

Nền tảng SaaS giám sát ứng dụng dành cho Developer, Freelancer và các team phát triển phần mềm nhỏ (Uptime Monitoring, API Monitoring, Error Tracking, Background Jobs).

## Cấu trúc thư mục (Nx Integrated Monorepo – 1 `package.json` ở root)

```text
devpulse/
├── apps/
│   ├── api/                  # NestJS REST API + Prisma ORM (apps/api/prisma)
│   ├── web/                  # React + Vite + Ant Design + Lucide Dashboard
│   ├── monitor-worker/       # Uptime HTTP Probe Worker (BullMQ)
│   └── telemetry-worker/     # Telemetry Processing Worker (BullMQ)
├── shared/
│   ├── shared-types/         # @devpulse/shared-types
│   ├── shared-constants/     # @devpulse/shared-constants
│   ├── shared-utils/         # @devpulse/shared-utils
│   └── shared-validation/    # @devpulse/shared-validation (Zod schemas)
├── packages/
│   ├── nestjs-sdk/           # NestJS Telemetry SDK (Phase 4)
│   └── node-sdk/             # Node.js Core SDK (Phase 4)
├── infrastructure/
│   ├── docker/               # docker-compose.yml (PostgreSQL 16, Redis 7)
│   └── nginx/                # Nginx reverse proxy config
├── docs/
│   ├── CODING_CONVENTIONS.md # Quy chuẩn đặt tên, cấu trúc, Git & bảo mật
│   ├── prd/                  # Product Requirement Document
│   └── architecture/         # System Architecture
├── package.json              # Single root package.json
├── nx.json
└── tsconfig.base.json
```

## Khởi chạy Local (Hybrid Docker Compose)

### 1. Cấu hình biến môi trường

```bash
cp .env.example .env
```

### 2. Bật PostgreSQL & Redis bằng Docker

```bash
pnpm docker:up
```

### 3. Cài đặt dependencies & tạo Prisma Client

```bash
pnpm install
pnpm db:generate
pnpm db:migrate
```

### 4. Chạy các ứng dụng ở chế độ dev

```bash
# Chạy API + Web cùng lúc
pnpm dev

# Hoặc chạy từng service riêng lẻ
pnpm dev:api
pnpm dev:web
pnpm dev:monitor-worker
pnpm dev:telemetry-worker
```

- **Web Dashboard:** `http://localhost:5173`
- **API Server:** `http://localhost:3001/api/health`
