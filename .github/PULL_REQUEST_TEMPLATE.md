## Mô tả thay đổi

<!-- Tóm tắt ngắn gọn tính năng / bản sửa lỗi trong PR này -->

## Phạm vi (Module / App)

- [ ] `apps/api` (NestJS + Prisma)
- [ ] `apps/web` (React + Ant Design)
- [ ] `apps/monitor-worker`
- [ ] `apps/telemetry-worker`
- [ ] `shared/*`
- [ ] `infrastructure/*`
- [ ] `docs/*`

## Checklist trước khi merge

- [ ] Đã chạy `pnpm typecheck` và `pnpm build` không lỗi
- [ ] Nếu có thay đổi `apps/api/prisma/schema.prisma`: đã tạo migration và chạy `pnpm db:generate`
- [ ] Mọi query dữ liệu nghiệp vụ đều kiểm tra đúng phạm vi `workspaceId` / `projectId`
- [ ] Không commit secret / `.env`
