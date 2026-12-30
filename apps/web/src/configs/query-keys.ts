export const QUERY_KEYS = {
  health: ['health'] as const,
  authMe: ['auth', 'me'] as const,
  workspaces: ['workspaces'] as const,
  workspaceMembers: (workspaceId: string) =>
    ['workspaces', workspaceId, 'members'] as const,
  workspaceInvites: (workspaceId: string) =>
    ['workspaces', workspaceId, 'invites'] as const,
  workspaceInvitePreview: (token: string) => ['workspace-invites', token] as const,
  projects: (workspaceId: string) => ['workspaces', workspaceId, 'projects'] as const,
  projectDetail: (workspaceId: string, projectId: string) =>
    ['workspaces', workspaceId, 'projects', projectId] as const,
  apiKeysRoot: (workspaceId: string) => ['workspaces', workspaceId, 'api-keys'] as const,
  apiKeys: (
    workspaceId: string,
    projectId?: string,
    environmentId?: string,
    search?: string,
  ) =>
    [
      'workspaces',
      workspaceId,
      'api-keys',
      projectId ?? 'all',
      environmentId ?? 'all',
      search,
    ] as const,
  monitors: (workspaceId: string) => ['workspaces', workspaceId, 'monitors'] as const,
  monitorDetail: (workspaceId: string, monitorId: string) =>
    ['workspaces', workspaceId, 'monitors', monitorId] as const,
  incidents: (workspaceId: string) => ['workspaces', workspaceId, 'incidents'] as const,
  dashboardOverview: (workspaceId: string) =>
    ['workspaces', workspaceId, 'dashboard', 'overview'] as const,
  notificationChannels: (workspaceId: string) =>
    ['workspaces', workspaceId, 'alerts', 'channels'] as const,
  alertRules: (workspaceId: string) =>
    ['workspaces', workspaceId, 'alerts', 'rules'] as const,
  telemetryOverviewRoot: (workspaceId: string) =>
    ['workspaces', workspaceId, 'telemetry', 'overview'] as const,
  telemetryOverview: (workspaceId: string, projectId?: string) =>
    ['workspaces', workspaceId, 'telemetry', 'overview', projectId ?? 'all'] as const,
  telemetryErrorsRoot: (workspaceId: string) =>
    ['workspaces', workspaceId, 'telemetry', 'errors'] as const,
  telemetryErrors: (workspaceId: string, projectId?: string) =>
    ['workspaces', workspaceId, 'telemetry', 'errors', projectId ?? 'all'] as const,
} as const;
