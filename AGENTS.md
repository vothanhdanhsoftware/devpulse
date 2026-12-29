# DevPulse – Agent Workspace Rules

Mọi thay đổi mã nguồn trong dự án **DevPulse** bắt buộc tuân thủ các quy tắc dưới đây (chi tiết đầy đủ tại `docs/CODING_CONVENTIONS.md`).

## 1. Kiến trúc & Stack cố định
- **Monorepo:** Nx Integrated Monorepo + `pnpm` với **duy nhất 1 `package.json` ở root** (không tạo `package.json` con trong `apps/*` hay `shared/*`; mỗi app/lib dùng `project.json` và `tsconfig.json`).
- **Backend (`apps/api`):** NestJS + PostgreSQL 16 + **Prisma ORM đặt tại `apps/api/prisma/schema.prisma`**.
- **Workers (`apps/monitor-worker`, `apps/telemetry-worker`):** NestJS standalone workers dùng BullMQ + Redis.
- **Frontend (`apps/web`):** React + Vite + TypeScript + **Ant Design (`antd`)** + **Lucide (`lucide-react`)** + **Axios** (`apps/web/src/lib/api-client.ts`). Không dùng `@ant-design/icons`, không gọi `fetch` rời rạc thay cho `apiClient`.
- **Shared (`shared/`):** Gồm `shared-types`, `shared-constants`, `shared-utils`, `shared-validation` (Zod). Import chéo qua alias `@devpulse/shared-*`. Không đưa code phụ thuộc NestJS/Prisma/React vào `shared/*`.
- **Hạ tầng (`infrastructure/`):** Toàn bộ Docker Compose (`infrastructure/docker/docker-compose.yml`), Dockerfile và Nginx đặt trong `infrastructure/`. Biến môi trường dùng chung 1 file `.env` ở root (mẫu tại `.env.example`).

## 2. Quy ước Đặt tên & Cấu trúc Code
- **Thư mục & file:** `kebab-case` (ví dụ `api-key.service.ts`, `workspace-switcher.tsx`).
- **TypeScript:** `strict: true`, **cấm dùng `any`**, ưu tiên named exports (`export function` / `export class`), dùng `PascalCase` cho class/type/interface/enum/component (không prefix `I`), `camelCase` cho biến/hàm/hook, `UPPER_SNAKE_CASE` cho hằng số toàn cục.
- **Prisma:** Model `PascalCase` số ít, field `camelCase` + `@map("snake_case")`, bảng `@@map("snake_case_plural")`, khóa chính UUID, luôn có `createdAt` và `updatedAt`, đánh `@@index` cho các khóa ngoại lọc tenant.
- **NestJS Module (`apps/api/src/modules/<feature>/`):** Controller mỏng (chỉ nhận request, validate bằng Zod từ `@devpulse/shared-validation`, gọi service); toàn bộ logic nằm ở Service.
- **Frontend (`apps/web/src/`):** Tổ chức theo `features/<domain>/{api,components,hooks,pages}`, `layouts/`, `routes/`, `lib/`.

## 3. Bảo mật & Multi-tenant (Bắt buộc)
- **Tenant Isolation:** Mọi thao tác đọc/sửa/xóa tài nguyên thuộc Workspace/Project bắt buộc xác thực quyền thành viên và lọc kèm `workspaceId` / `projectId`.
- **Không lộ dữ liệu nhạy cảm:** Không trả `passwordHash`, `keyHash`, token bí mật ra API response hoặc log. API Key chỉ hiển thị plaintext 1 lần khi tạo.
- **Worker fail-safe:** Mọi HTTP probe hoặc background job đều phải có timeout và xử lý lỗi để không làm crash tiến trình worker.

## 4. Git Workflow & Kiểm chứng
- **3 nhánh chính:** `main` (Production), `staging` (Test), `developer` (Tích hợp tính năng). Mọi nhánh tính năng tách từ `developer` (`feat/*`, `fix/*`, `refactor/*`, `chore/*`).
- **Commit:** Conventional Commits (`feat(api): ...`, `feat(web): ...`, `fix(worker): ...`).
- **Kiểm tra bắt buộc trước khi kết thúc tác vụ code:** chạy `pnpm typecheck` và `pnpm build` (và `pnpm db:generate` nếu sửa `schema.prisma`).
