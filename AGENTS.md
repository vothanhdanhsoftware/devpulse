# DevPulse – Agent Workspace Rules

Mọi thay đổi mã nguồn trong dự án **DevPulse** bắt buộc tuân thủ các quy tắc dưới đây (chi tiết đầy đủ tại `docs/CODING_CONVENTIONS.md`).

## 1. Kiến trúc & Stack cố định

- **Monorepo:** Nx Integrated Monorepo + `pnpm` với **duy nhất 1 `package.json` ở root** (không tạo `package.json` con trong `apps/*` hay `shared/*`; mỗi app/lib dùng `project.json` và `tsconfig.json`).
- **Backend (`apps/api`):** NestJS + PostgreSQL 16 + **Prisma ORM đặt tại `apps/api/prisma/schema.prisma`** + **`bcrypt`** (cho hash mật khẩu).
- **Workers (`apps/monitor-worker`, `apps/telemetry-worker`):** NestJS standalone workers dùng BullMQ + Redis.
- **Frontend (`apps/web`):** React + Vite + TypeScript + **Ant Design (`antd`)** + **Tailwind CSS** + **Lucide (`lucide-react`)** + **Sonner (`sonner`)** + **Axios** (`apps/web/src/apis/api-client.ts`) + **`@tanstack/react-query`** + **`react-hook-form` & `@hookform/resolvers/zod`**.
  - Không dùng `@ant-design/icons`, không gọi `fetch` rời rạc thay cho `apiClient`.
  - Chỉ import Ant Design và `toast` (Sonner) qua lớp bọc `apps/web/src/components/ui/*` (ngoại lệ: `configs/theme.ts`, `i18n/antd-locale.ts`, `provider/toast-provider.tsx`). Mọi thông báo toast dùng `toast` từ `components/ui` (không dùng `message`/`notification` của Ant Design).
  - **Cấm tuyệt đối dùng inline `style={{ ... }}`** trong JSX/TSX; toàn bộ styling dùng class **Tailwind CSS** nối với CSS variables `--dp-*` sinh từ `apps/web/src/configs/colors.ts` (không hard-code `#xxxxxx` ở nơi khác).
  - Mọi truy vấn/mutation bất đồng bộ quản lý qua `@tanstack/react-query` (`QUERY_KEYS` tại `configs/query-keys.ts`); mọi Form dùng `react-hook-form` + `zodResolver` kết hợp `FormField` và schema từ `@devpulse/shared-validation`.
- **Shared (`shared/`):** Gồm `shared-types`, `shared-constants`, `shared-utils`, `shared-validation` (Zod). Mỗi module/nghiệp vụ trong `src/` phải tách thành file riêng (`auth.types.ts`, `workspace.schema.ts`…), còn `src/index.ts` chỉ dùng để `export *` tổng hợp. Import chéo qua alias `@devpulse/shared-*`. Không đưa code phụ thuộc NestJS/Prisma/React vào `shared/*`.
- **Hạ tầng (`infrastructure/`):** Toàn bộ Docker Compose (`infrastructure/docker/docker-compose.yml`), Dockerfile và Nginx đặt trong `infrastructure/`. Biến môi trường dùng chung 1 file `.env` ở root (mẫu tại `.env.example`).

## 2. Quy ước Đặt tên & Cấu trúc Code

- **Thư mục & file:** `kebab-case` (ví dụ `api-key.service.ts`, `workspace-switcher.tsx`).
- **TypeScript:** `strict: true`, **cấm dùng `any`**, ưu tiên named exports (`export function` / `export class`), dùng `PascalCase` cho class/type/interface/enum/component (không prefix `I`), `camelCase` cho biến/hàm/hook, `UPPER_SNAKE_CASE` cho hằng số toàn cục.
- **Prisma:** Model `PascalCase` số ít, field `camelCase` + `@map("snake_case")`, bảng `@@map("snake_case_plural")`, khóa chính UUID, luôn có `createdAt` và `updatedAt`, đánh `@@index` cho các khóa ngoại lọc tenant.
- **NestJS Module (`apps/api/src/modules/<feature>/`):** Bắt buộc tách 5 thành phần **Controller → Service (+ Mapper) → Repository + Types**:
  - `<feature>.controller.ts`: Mỏng — chỉ nhận HTTP request, validate bằng Zod từ `@devpulse/shared-validation`, gọi Service, trả response chuẩn.
  - `<feature>.service.ts`: Xử lý toàn bộ business logic, phân quyền, hash/token — **không** inject trực tiếp `PrismaService`, gọi `<Feature>Mapper` để chuẩn hóa kết quả trả về.
  - `<feature>.mapper.ts`: Chứa các hàm/static method thuần TypeScript có khai báo kiểu tường minh, chuyển đổi raw Prisma record sang DTO chuẩn của `@devpulse/shared-types` (convert `Date` → ISO string, làm phẳng `_count`, loại bỏ trường nhạy cảm).
  - `<feature>.repository.ts`: Duy nhất lớp Repository được inject `PrismaService` để thực thi truy vấn DB & `$transaction` và trả về raw Prisma record.
  - `<feature>.types.ts`: Chứa toàn bộ `interface` / `type` nội bộ của module (raw DB records, repository params, service results); không khai báo `interface` rời rạc bên trong các file logic.
- **Frontend (`apps/web/src/`):** Tổ chức theo tầng: `apis/`, `components/` (+ `components/ui/` bọc Ant Design & `toast`), `configs/`, `hooks/`, `i18n/`, `layouts/`, `pages/<domain>/` (+ `components/` tách riêng `<domain>-filter.tsx`, `<domain>-table.tsx`, `<domain>-modal.tsx`, `<domain>-drawer.tsx` và `<domain>-components.types.ts`), `provider/`, `routes/`, `stores/`, `utils/`. Mỗi thư mục dùng `index.ts` chỉ để `export *`. Các `interface`/`type` nội bộ của FE (context, props phức tạp, client config) tách riêng ra file `*.types.ts`. Text giao diện đặt trong các file **JSON phân cấp lồng nhau** `i18n/locales/{vi,en}/<namespace>.json` (dùng `i18next` + `react-i18next` `useTranslation('<namespace>')` → `t('login.title')`, hỗ trợ `{{variable}}`), đường dẫn dùng `ROUTES` trong `configs/routes.ts`.

## 3. Bảo mật & Multi-tenant (Bắt buộc)

- **Tenant Isolation:** Mọi thao tác đọc/sửa/xóa tài nguyên thuộc Workspace/Project bắt buộc xác thực quyền thành viên và lọc kèm `workspaceId` / `projectId`.
- **Không lộ dữ liệu nhạy cảm:** Không trả `passwordHash`, `keyHash`, token bí mật ra API response hoặc log. API Key chỉ hiển thị plaintext 1 lần khi tạo.
- **Worker fail-safe:** Mọi HTTP probe hoặc background job đều phải có timeout và xử lý lỗi để không làm crash tiến trình worker.

## 4. Git Workflow & Kiểm chứng

- **3 nhánh chính:** `main` (Production), `staging` (Test), `developer` (Tích hợp tính năng). Mọi nhánh tính năng tách từ `developer` (`feat/*`, `fix/*`, `refactor/*`, `chore/*`).
- **Commit:** Conventional Commits (`feat(api): ...`, `feat(web): ...`, `fix(worker): ...`).
- **Response & Đa ngôn ngữ (`vi` / `en`) qua `@common`:**
  - Tuyệt đối **không** throw chuỗi lỗi cứng trực tiếp trong Service/Guard. Mọi mã lỗi và thông báo thành công phải khai báo song ngữ `{ vi, en }` trong `apps/api/src/common/code-type/{error,success}/*.ts` (theo chuẩn `ErrorType` / `SuccessType`) và import qua alias `@common` (ví dụ: `throw new UnauthorizedException(authErrorTypes().AUTH_INCORRECT);` và `return ok(data, authSuccessTypes().AUTH_LOGIN_SUCCESS);`).
  - Ở Frontend (`apps/web`), dùng `useLocale()` / `extractApiErrorMessage()` để tự động hiển thị đúng ngôn ngữ `vi` hoặc `en` người dùng đang chọn.
- **Tách hàm tiện ích (`utils`):** Không viết hàm helper dùng chung rải rác trong `service` hay `component`. Hàm thuần TS chạy được cả Node & Browser đặt vào `shared/shared-utils/src/*.utils.ts`; hàm đặc thù Node (`node:crypto`, stream…) đặt vào `apps/api/src/common/utils/*.utils.ts`; hàm đặc thù Browser/DOM đặt vào `apps/web/src/utils/*.utils.ts`.
- **Kiểm tra bắt buộc trước khi kết thúc tác vụ code:** chạy `pnpm format` (hoặc `pnpm format:check`), `pnpm typecheck` và `pnpm build` (và `pnpm db:generate` nếu sửa `schema.prisma`).
