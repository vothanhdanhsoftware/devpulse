import type { WorkspaceRole } from '@devpulse/shared-types';

/**
 * NGUỒN MÀU DUY NHẤT của toàn bộ giao diện.
 * Muốn đổi màu thương hiệu / nền / chữ: chỉ sửa tại file này.
 * - `configs/theme.ts` map các màu này vào Ant Design token.
 * - `applyThemeCssVariables()` đẩy các màu này thành CSS variable (`--dp-*`) cho CSS thuần.
 */
export const COLORS = {
  primary: '#2563eb',
  success: '#16a34a',
  warning: '#f59e0b',
  error: '#dc2626',
  info: '#0ea5e9',

  text: {
    base: '#0f172a',
    secondary: '#475569',
    muted: '#94a3b8',
    subtle: '#64748b',
    inverse: '#ffffff',
  },

  background: {
    layout: '#f5f7fa',
    container: '#ffffff',
    sider: '#0f172a',
    authFrom: '#0f172a',
    authTo: '#1e293b',
  },

  border: '#e2e8f0',

  brand: {
    accent: '#60a5fa',
  },
} as const;

/** Tên màu preset của Ant Design `Tag` dùng chung cho toàn dự án. */
export const TAG_COLORS = {
  me: 'cyan',
  environment: 'geekblue',
  health: {
    ok: 'success',
    degraded: 'warning',
  },
  role: {
    OWNER: 'purple',
    ADMIN: 'blue',
    MEMBER: 'green',
    VIEWER: 'default',
  } satisfies Record<WorkspaceRole, string>,
} as const;
