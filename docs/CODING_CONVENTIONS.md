# DevPulse – Coding Conventions & Engineering Rules

Tài liệu này quy định toàn bộ quy tắc đặt tên, cấu trúc thư mục, chuẩn viết code, bảo mật và quy trình Git áp dụng xuyên suốt dự án **DevPulse**.

---

## 1. Git Workflow & Commit Convention

### 1.1. Mô hình 3 nhánh chính

- `main`: Mã nguồn **Production** (chỉ nhận PR từ `staging` hoặc hotfix khẩn cấp).
- `staging`: Môi trường **Staging / Test** (chỉ nhận PR từ `developer`).
- `developer`: Nhánh tích hợp tính năng (mọi nhánh tính năng đều tách từ `developer` và merge ngược về `developer`).

### 1.2. Đặt tên nhánh (Branch Naming)

Luôn dùng `kebab-case`, tách từ `developer`:

- `feat/<mo-ta-ngan>` — tính năng mới (ví dụ: `feat/auth-workspace`, `feat/uptime-monitor`)
- `fix/<mo-ta-ngan>` — sửa lỗi (ví dụ: `fix/jwt-refresh-expiry`)
- `refactor/<mo-ta-ngan>` — tối ưu code không đổi hành vi
- `chore/<mo-ta-ngan>` — cấu hình, CI, dependency, docs

### 1.3. Quy ước Commit (Conventional Commits)

Định dạng: `<type>(<scope>): <mô tả ngắn, dạng mệnh lệnh>`

- **Type:** `feat`, `fix`, `refactor`, `chore`, `docs`, `test`, `perf`
- **Scope:** `api`, `web`, `monitor-worker`, `telemetry-worker`, `shared`, `prisma`, `infra`, `ci`
- **Ví dụ:**
  - `feat(api): implement jwt auth and workspace rbac`
  - `feat(web): build login page and workspace switcher`
  - `fix(monitor-worker): handle http timeout without crashing job`
  - `chore(prisma): add monitors and incidents tables`

---

## 2. Cấu trúc Monorepo & Quy tắc Import

- **Single root `package.json`:** Toàn bộ dependency được quản lý tập trung tại root `package.json`; mỗi app/lib chỉ có `project.json` và `tsconfig.json`.
- **Import qua alias `@devpulse/*`:**
  - Dùng `@devpulse/shared-types`, `@devpulse/shared-constants`, `@devpulse/shared-utils`, `@devpulse/shared-validation`.
  - **Cấm** import tương đối xuyên giữa các app (ví dụ cấm `apps/web` import từ `apps/api`).
- **Quy tắc cho `shared/*`:**
  - Chỉ chứa TypeScript thuần (types, constants, pure helper functions, Zod schemas).
  - **Mỗi nhóm nghiệp vụ tách thành 1 file riêng** trong `src/` (`auth.types.ts`, `workspace.constants.ts`, `string.utils.ts`, `auth.schema.ts`…); file `src/index.ts` **chỉ dùng để `export *` tổng hợp** (barrel file), không viết trực tiếp logic/type vào `index.ts`.
  - **Không** phụ thuộc vào NestJS, Prisma, React hay Ant Design để dùng chung được cho cả Backend và Frontend.

---

## 3. Quy ước Đặt tên (Naming Conventions)

| Đối tượng                           | Quy ước                                     | Ví dụ đúng                                           | Ví dụ tránh                                  |
| ----------------------------------- | ------------------------------------------- | ---------------------------------------------------- | -------------------------------------------- |
| **Thư mục & File**                  | `kebab-case`                                | `api-key.service.ts`, `workspace-switcher.tsx`       | `ApiKeyService.ts`, `workspace_switcher.tsx` |
| **Class / Interface / Type / Enum** | `PascalCase` (không prefix `I`)             | `AuthService`, `WorkspaceSummary`, `WorkspaceRole`   | `IWorkspaceSummary`, `auth_service`          |
| **React Component**                 | Export `PascalCase` trong file `kebab-case` | `export function LoginPage()` trong `login-page.tsx` | `export default function login()`            |
| **Biến / Hàm / Method / Hook**      | `camelCase`                                 | `getWorkspaceById`, `useAuth`, `isActive`            | `GetWorkspace`, `get_workspace`              |
| **Hằng số toàn cục**                | `UPPER_SNAKE_CASE`                          | `QUEUE_NAMES`, `API_KEY_PREFIX`, `MONITOR_DEFAULTS`  | `queueNames`                                 |
| **Boolean**                         | Bắt đầu bằng `is`, `has`, `can`, `should`   | `isUp`, `hasAccess`, `canManageMembers`              | `active`, `admin`                            |

### 3.1. Database & Prisma (`apps/api/prisma/schema.prisma`)

- **Model:** `PascalCase` số ít (`User`, `WorkspaceMember`, `ApiKey`).
- **Field:** `camelCase`, ánh xạ cột PostgreSQL bằng `@map("snake_case")`.
- **Tên bảng:** `snake_case` số nhiều bằng `@@map("workspace_members")`.
- **Khóa chính & Audit:** Dùng UUID (`@id @default(uuid())`) và luôn có `createdAt`, `updatedAt`.
- **Index:** Mọi cột khóa ngoại dùng để lọc tenant (`workspaceId`, `projectId`, `environmentId`) hoặc truy vấn theo thời gian (`createdAt`) phải có `@@index`.

### 3.2. REST API Endpoints

- Prefix toàn cục: `/api`.
- Dùng danh từ số nhiều `kebab-case`:
  - `GET /api/workspaces`
  - `POST /api/workspaces/:workspaceId/projects`
  - `GET /api/projects/:projectId/api-keys`
- Chỉ dùng động từ ở cuối cho hành động đặc thù: `POST /api/auth/login`, `POST /api/api-keys/:id/revoke`.

---

## 4. Quy chuẩn Backend (`apps/api` & Workers)

### 4.1. Cấu trúc một Module NestJS (Bắt buộc: Controller → Service + Mapper → Repository + Types)

Mỗi nghiệp vụ nằm trong `apps/api/src/modules/<feature>/`:

```text
modules/workspace/
├── workspace.module.ts
├── workspace.controller.ts   # Mỏng: chỉ nhận request, validate bằng Zod, gọi service
├── workspace.service.ts      # Business logic, kiểm tra quyền, gọi Mapper (KHÔNG gọi PrismaService)
├── workspace.mapper.ts       # Thuần TS: chuyển đổi raw Prisma record -> DTO @devpulse/shared-types
├── workspace.repository.ts   # Duy nhất lớp này inject PrismaService & trả về raw Prisma record
├── workspace.types.ts        # Toàn bộ interface/type nội bộ của module (raw records, params, results)
└── guards/                   # Guard riêng của module (nếu có)
```

### 4.2. Validation, Đa ngôn ngữ (`vi` / `en`) & Response Format (`common/code-type`)

- **Validation:** Dùng chung Zod schema từ `@devpulse/shared-validation` qua `ZodValidationPipe`.
- **Mã lỗi & Thành công đa ngôn ngữ (`apps/api/src/common/code-type/`):**
  - **Cấm** throw chuỗi text cứng trong `Service` / `Guard`. Toàn bộ thông báo phải định nghĩa song ngữ `{ vi, en }` trong `common/code-type/error/<feature>.error.ts` (`ErrorType`) và `common/code-type/success/<feature>.success.ts` (`SuccessType`), import qua alias `@common`.
  - Ví dụ trong Service: `throw new UnauthorizedException(authErrorTypes().AUTH_INCORRECT);`
  - Ví dụ trong Controller: `return ok(data, authSuccessTypes().AUTH_LOGIN_SUCCESS);`
- **Response chuẩn:** Thống nhất theo `ApiSuccessResponse<T>` và `ApiErrorResponse` (luôn có `errorCode` và `message: { vi, en }`) trong `@devpulse/shared-types`.
- **HTTP Status:** Dùng đúng chuẩn (`200 OK`, `201 Created`, `204 No Content`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`).

### 4.3. Quy tắc Bảo mật & Multi-tenant (Bắt buộc)

1. **Tenant Isolation:** Mọi thao tác đọc/sửa/xóa tài nguyên thuộc Workspace hoặc Project **bắt buộc** kiểm tra quyền thành viên và lọc theo `workspaceId` / `projectId`. Không bao giờ chỉ tìm theo `id` đơn lẻ mà bỏ qua quyền sở hữu.
2. **Dữ liệu nhạy cảm:** Không bao giờ trả `passwordHash`, `keyHash` hoặc token bí mật ra API response hoặc log.
3. **API Key:** Chỉ trả plaintext 1 lần duy nhất lúc tạo; DB chỉ lưu `keyPrefix` + SHA-256 `keyHash`.
4. **Worker an toàn:** Mọi HTTP probe trong `monitor-worker` phải có `timeout` rõ ràng, bắt lỗi đầy đủ và không để 1 job lỗi làm crash cả worker process.

---

## 5. Quy chuẩn Frontend (`apps/web`)

### 5.1. Cấu trúc thư mục `apps/web/src/`

```text
src/
├── lib/                 # api-client.ts (Axios), helpers cấu hình
├── layouts/             # AuthLayout, DashboardLayout
├── routes/              # Router, ProtectedRoute
├── components/          # UI component dùng chung giữa nhiều feature
└── features/            # Chia theo nghiệp vụ (auth, workspace, project, monitor...)
    └── auth/
        ├── api/         # Hàm gọi apiClient (auth.api.ts)
        ├── components/  # Component riêng của feature
        ├── hooks/       # Custom hooks (use-auth.ts)
        └── pages/       # Trang (login-page.tsx, register-page.tsx)
```

### 5.2. UI, Icon & API Client

- **UI Library:** Dùng **Ant Design (`antd`)** cho layout, form, table, modal, tag, notification.
- **Icons:** Dùng thống nhất **Lucide (`lucide-react`)** (không cài/trộn thêm `@ant-design/icons`).
- **Kết nối API:** Mọi lời gọi HTTP **bắt buộc** đi qua `apiClient` (Axios) trong `src/lib/api-client.ts`, không dùng `fetch` rời rạc trong component.
- **Validation:** Tái sử dụng schema từ `@devpulse/shared-validation` cho các form nhập liệu quan trọng.

---

## 6. Quy chuẩn TypeScript & Chất lượng Code

- **Strict Mode:** Giữ `"strict": true` trong `tsconfig.base.json`.
- **Cấm `any`:** Không dùng `any` (thay bằng `unknown` kèm kiểm tra kiểu hoặc generic).
- **Named Export:** Ưu tiên `export function` / `export class` thay cho `export default` để IDE refactor và auto-import chính xác.
- **Early Return:** Ưu tiên kiểm tra điều kiện lỗi và `return` / `throw` sớm thay vì lồng nhiều tầng `if/else`.
- **Biến môi trường:** Dùng 1 file `.env` ở root (không commit). Bất kỳ biến môi trường mới nào đều phải cập nhật vào `.env.example`.
- **Tách hàm tiện ích (`utils`):**
  - Thuần TypeScript (chạy được cả BE + FE): đặt trong `shared/shared-utils/src/<domain>.utils.ts` và export qua `index.ts`.
  - Phụ thuộc Node runtime (`node:crypto`, file/buffer…): đặt trong `apps/api/src/common/utils/<domain>.utils.ts`.
  - Phụ thuộc Browser (`localStorage`, DOM…): đặt trong `apps/web/src/features/<domain>/utils/` hoặc `apps/web/src/lib/`.
- **Format code (Prettier):** Dùng cấu hình `.prettierrc` ở root (Format on Save đã bật trong `.vscode/settings.json`).
- **Kiểm tra trước khi push/PR:**
  ```bash
  pnpm format
  pnpm db:generate
  pnpm typecheck
  pnpm build
  ```
