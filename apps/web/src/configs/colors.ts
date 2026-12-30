import type {
  ApiKeyStatus,
  EnvironmentType,
  ErrorGroupStatus,
  HttpMethod,
  IncidentStatus,
  MonitorStatus,
  NotificationChannelType,
  WorkspaceRole,
} from '@devpulse/shared-types';

/**
 * NGUỒN MÀU DUY NHẤT của toàn bộ giao diện.
 * Muốn đổi màu thương hiệu / nền / chữ: chỉ sửa tại file này.
 * - `configs/theme.ts` map các màu này vào Ant Design token.
 * - `applyThemeCssVariables()` đẩy các màu này thành CSS variable (`--dp-*`) cho CSS thuần.
 */
export const COLORS = {
  primary: '#4E61F6',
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
    sider: '#ffffff',
    authFrom: '#0f172a',
    authTo: '#1e293b',
  },

  menu: {
    itemHoverBg: '#EEF1FF',
    itemSelectedBg: '#DFE4FE',
    itemActiveBg: '#CFD7FD',
  },

  border: '#e2e8f0',

  brand: {
    accent: '#4E61F6',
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
  environmentType: {
    DEVELOPMENT: 'blue',
    STAGING: 'orange',
    PRODUCTION: 'red',
  } satisfies Record<EnvironmentType, string>,
  apiKeyStatus: {
    ACTIVE: 'success',
    REVOKED: 'default',
  } satisfies Record<ApiKeyStatus, string>,
  monitorStatus: {
    UP: 'success',
    DOWN: 'error',
    DEGRADED: 'warning',
    PAUSED: 'default',
    PENDING: 'processing',
  } satisfies Record<MonitorStatus, string>,
  httpMethod: {
    GET: 'blue',
    POST: 'green',
    PUT: 'orange',
    PATCH: 'gold',
    DELETE: 'red',
    HEAD: 'purple',
  } satisfies Record<HttpMethod, string>,
  incidentStatus: {
    OPEN: 'error',
    ACKNOWLEDGED: 'warning',
    RESOLVED: 'success',
  } satisfies Record<IncidentStatus, string>,
  channelType: {
    TELEGRAM: 'blue',
    EMAIL: 'purple',
    WEBHOOK: 'cyan',
  } satisfies Record<NotificationChannelType, string>,
  errorGroupStatus: {
    OPEN: 'error',
    RESOLVED: 'success',
    IGNORED: 'default',
  } satisfies Record<ErrorGroupStatus, string>,
} as const;
