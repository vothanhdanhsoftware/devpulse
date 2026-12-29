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

### 5.1. Cấu trúc thư mục `apps/web/src/` (tổ chức theo tầng)

```text
src/
├── apis/          # api-client.ts (Axios) + các hàm gọi API: auth.api.ts, workspace.api.ts...
├── components/    # Component dùng chung (language-switcher, workspace-switcher...)
│   └── ui/        # Lớp bọc Ant Design: avatar.tsx, button.tsx, table.tsx... (+ index.ts)
├── configs/       # colors.ts (NGUỒN MÀU DUY NHẤT), theme.ts, env.ts, routes.ts, storage.ts
├── hooks/         # use-auth.ts, use-locale.ts, use-health.ts, useTranslation...
├── i18n/          # i18next + react-i18next: locales/{vi,en}/*.json (nested JSON) + antd locale
├── layouts/       # auth-layout.tsx, main-layout.tsx
├── pages/         # Theo nghiệp vụ: auth/, dashboard/, project/, api-key/, workspace/...
│   └── <domain>/  # <domain>-page.tsx (mỏng, chỉ lắp ghép state & component)
│       └── components/ # <domain>-filter.tsx, <domain>-table.tsx, <domain>-modal.tsx, <domain>-components.types.ts, index.ts
├── provider/      # toast-provider.tsx (Sonner Toaster)...
├── routes/        # app-router.tsx, protected-route.tsx, guest-route.tsx
├── stores/        # Provider + Context: auth.store.tsx, locale.store.tsx
└── utils/         # Hàm tiện ích thuần browser
```

Mỗi thư mục có `index.ts` chỉ để `export *` tổng hợp (barrel).

### 5.2. UI, Màu sắc, Icon & API Client

- **UI Library:** Dùng **Ant Design (`antd`)** nhưng **chỉ import qua lớp bọc `src/components/ui/*`** (ví dụ `import { Button, Table } from '../components/ui'`). Không import trực tiếp từ `'antd'` trong page/component. Ngoại lệ duy nhất: `configs/theme.ts` và `i18n/antd-locale.ts`.
- **Lớp bọc `components/ui`:** Mỗi component Ant Design là 1 file kebab-case, giữ nguyên props gốc để dễ tuỳ biến tập trung:
  ```tsx
  import { Avatar as AntAvatar } from 'antd';
  import type { ComponentProps, ReactElement } from 'react';

  export type AvatarProps = ComponentProps<typeof AntAvatar>;

  export function Avatar(componentProps: AvatarProps): ReactElement {
    return <AntAvatar {...componentProps} />;
  }
  ```
  Component generic (`Form`, `Select`, `Table`, `Segmented`) giữ tham số generic. Cần thêm component mới của Ant Design thì tạo file bọc mới và export trong `components/ui/index.ts`.
- **Màu sắc & Styling bằng Tailwind CSS (Cấm inline style):**
  - Mọi màu định nghĩa duy nhất ở `src/configs/colors.ts` (`COLORS`, `TAG_COLORS`); `src/configs/theme.ts` map vào token/`components` của Ant Design và đẩy ra CSS variable `--dp-*`; `apps/web/tailwind.config.cjs` ánh xạ các class màu (`bg-primary`, `text-inverse`, `text-muted`, `border-border`…) trực tiếp vào `var(--dp-color-*)`.
  - **Cấm tuyệt đối dùng inline `style={{ ... }}`** trên JSX/TSX và **cấm** hard-code mã màu (`#xxxxxx`) trong page/component/CSS — toàn bộ layout, spacing, typography dùng class **Tailwind CSS**.
- **Data Fetching & State Server (`@tanstack/react-query`):**
  - Cấu hình `queryClient` tại `src/configs/query-client.ts` và gom toàn bộ query key vào `QUERY_KEYS` tại `src/configs/query-keys.ts`.
  - Dùng `useQuery` / `useMutation` trong `src/hooks/` hoặc page, tự động `invalidateQueries` khi mutation thành công (không tự quản lý `useEffect` + `useState` loading/fetch thủ công cho dữ liệu server).
- **Form & Validation (`react-hook-form` + `@hookform/resolvers/zod`):**
  - Mọi form nhập liệu dùng `useForm` (`react-hook-form`) kết hợp `zodResolver` với schema từ `@devpulse/shared-validation` và component `FormField` trong `src/components/ui/form-field.tsx`.
- **Text giao diện đa ngôn ngữ (`i18next` + `react-i18next`):** Khai báo dưới dạng **JSON phân cấp lồng nhau** trong `src/i18n/locales/vi/<namespace>.json` và `en/<namespace>.json` (hỗ trợ nội suy `{{variable}}`); `enResources` bị ràng kiểu theo `I18nResources` của `vi` nên thiếu key sẽ báo lỗi biên dịch. Sử dụng qua `const { t } = useTranslation('<namespace>')` → `t('login.title')`.
- **Đường dẫn trang:** Dùng hằng `ROUTES` trong `configs/routes.ts`, không viết chuỗi path rời rạc.
- **Toast Notification (`sonner`):** Dùng `<ToastProvider>` tại `src/provider/toast-provider.tsx` và gọi `toast.success(...)` / `toast.error(...)` import qua `src/components/ui` (không dùng `message` của Ant Design).
- **Icons:** Dùng thống nhất **Lucide (`lucide-react`)** (không cài/trộn thêm `@ant-design/icons`).
- **Kết nối API:** Mọi lời gọi HTTP **bắt buộc** đi qua `apiClient` (Axios) trong `src/apis/api-client.ts`, không dùng `fetch` rời rạc trong component.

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
  - Phụ thuộc Browser (`localStorage`, DOM…): đặt trong `apps/web/src/utils/<domain>.utils.ts`.
- **Format code (Prettier):** Dùng cấu hình `.prettierrc` ở root (Format on Save đã bật trong `.vscode/settings.json`).
- **Kiểm tra trước khi push/PR:**
  ```bash
  pnpm format
  pnpm db:generate
  pnpm typecheck
  pnpm build
  ```
